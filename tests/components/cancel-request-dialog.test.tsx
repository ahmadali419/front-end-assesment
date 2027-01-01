// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CancelRequestDialog from "@/components/organisms/cancel-request-dialog";
import { backend, renderWithProviders } from "./setup";

const pendingRequest = () => backend.store.requests.find(({ status }) => status === "pending")!;

describe("CancelRequestDialog", () => {
  it("sends one cancellation however often the button is pressed", async () => {
    const request = pendingRequest();
    const onOpenChange = vi.fn();
    renderWithProviders(<CancelRequestDialog request={request} open onOpenChange={onOpenChange} />);

    const confirm = screen.getByRole("button", { name: "Cancel request" });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await waitFor(() => expect(confirm).toBeDisabled());

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(backend.cancelCalls).toBe(1);
    expect(backend.store.getRequest(request.id)?.status).toBe("cancelled");
  });

  it("stays open and explains a rejected cancellation", async () => {
    const request = pendingRequest();
    const onOpenChange = vi.fn();
    renderWithProviders(<CancelRequestDialog request={request} open onOpenChange={onOpenChange} />);
    backend.store.cancelRequest(request.id);

    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already accepted");
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
