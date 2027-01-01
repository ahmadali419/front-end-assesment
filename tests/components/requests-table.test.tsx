// @vitest-environment jsdom
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { RequestsTable } from "@/components/organisms/requests-table";
import { backend, FakeEventSource, renderWithProviders } from "./setup";

vi.mock("next/link", () => ({
  default: ({ children, ...props }: ComponentProps<"a">) => <a {...props}>{children}</a>,
}));

vi.mock("next/dynamic", async () => {
  const { lazy, Suspense } = await import("react");
  return {
    default: (load: Parameters<typeof lazy>[0]) => {
      const Component = lazy(load);
      return (props: object) => (
        <Suspense>
          <Component {...props} />
        </Suspense>
      );
    },
  };
});

vi.mock("next/navigation", async () => {
  const { useMemo, useSyncExternalStore } = await import("react");
  const listeners = new Set<() => void>();
  const replaceState = window.history.replaceState.bind(window.history);
  window.history.replaceState = (...args) => {
    replaceState(...args);
    listeners.forEach((notify) => notify());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    useSearchParams: () => {
      const search = useSyncExternalStore(subscribe, () => window.location.search);
      return useMemo(() => new URLSearchParams(search), [search]);
    },
  };
});

const requestLinks = () => screen.findAllByRole("link", { name: /^REQ-/ });

describe("RequestsTable", () => {
  it("searches and pages through the API", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RequestsTable />);
    expect(await requestLinks()).toHaveLength(10);

    const firstId = (await requestLinks())[0]!.textContent;
    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText(/^Page 2 of/);
    expect((await requestLinks())[0]!.textContent).not.toBe(firstId);

    await user.type(screen.getByRole("searchbox", { name: "Search requests" }), "REQ-1003");
    await waitFor(async () => expect(await requestLinks()).toHaveLength(1));
    expect(window.location.search).toBe("?search=REQ-1003");
  });

  it("offers a way out when nothing matches", async () => {
    window.history.replaceState(null, "", "/?search=no-such-request");
    const user = userEvent.setup();
    renderWithProviders(<RequestsTable />);
    await screen.findByText("No requests match these filters");
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(await requestLinks()).toHaveLength(10);
  });

  it("recovers from a failed load with Try again", async () => {
    backend.listFails = true;
    const user = userEvent.setup();
    renderWithProviders(<RequestsTable />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Requests could not be loaded");

    backend.listFails = false;
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await requestLinks()).toHaveLength(10);
  });

  it("shows a live change and ignores an older event that arrives later", async () => {
    const pending = backend.store.requests.filter(({ status }) => status === "pending").at(-1)!;
    window.history.replaceState(null, "", `/?search=${pending.id}`);
    renderWithProviders(<RequestsTable />);
    const row = (await screen.findByRole("link", { name: pending.id })).closest("tr")!;
    expect(row).toHaveTextContent("Pending");

    const send = (sequence: number, status: string) =>
      act(async () => {
        FakeEventSource.current!.emit("change", {
          eventId: `evt-${sequence}`,
          sequence,
          type: "request.updated",
          entityId: pending.id,
          occurredAt: new Date().toISOString(),
          payload: { status, provider: null, updatedAt: new Date().toISOString() },
        });
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
    await send(2, "cancelled");
    expect(row).toHaveTextContent("Cancelled");
    await send(1, "accepted");
    expect(row).toHaveTextContent("Cancelled");
  });

  it("lets an admin cancel a pending request from its row", async () => {
    window.history.replaceState(null, "", "/?status=pending");
    const user = userEvent.setup();
    renderWithProviders(<RequestsTable />);
    const id = (await requestLinks())[0]!.textContent!;

    await user.click(screen.getByRole("button", { name: `Cancel request ${id}` }));
    const dialog = await screen.findByRole("alertdialog", { name: `Cancel request ${id}?` });
    expect(backend.cancelCalls).toBe(0);
    await user.click(within(dialog).getByRole("button", { name: "Cancel request" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(backend.store.getRequest(id)?.status).toBe("cancelled");
    await waitFor(() => expect(screen.queryByRole("link", { name: id })).not.toBeInTheDocument());
  });

  it("blocks the cancellation when the request changed after the row loaded", async () => {
    window.history.replaceState(null, "", "/?status=pending");
    const user = userEvent.setup();
    renderWithProviders(<RequestsTable />);
    const id = (await requestLinks())[0]!.textContent!;
    backend.store.cancelRequest(id);

    await user.click(screen.getByRole("button", { name: `Cancel request ${id}` }));
    const dialog = await screen.findByRole("alertdialog");
    await waitFor(() => expect(dialog).toHaveTextContent("can no longer be cancelled"));
    expect(within(dialog).getByRole("button", { name: "Cancel request" })).toBeDisabled();
  });

  it("offers no cancel action on other statuses, or to a viewer", async () => {
    window.history.replaceState(null, "", "/?status=completed");
    const { unmount } = renderWithProviders(<RequestsTable />);
    await requestLinks();
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Cancel request/ })).not.toBeInTheDocument();
    unmount();

    backend.role = "viewer";
    window.history.replaceState(null, "", "/?status=pending");
    renderWithProviders(<RequestsTable />);
    await requestLinks();
    expect(screen.queryByRole("columnheader", { name: "Actions" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Cancel request/ })).not.toBeInTheDocument();
  });
});
