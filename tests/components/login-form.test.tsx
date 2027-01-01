// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/organisms/login-form";
import { goToApp } from "@/lib/navigation";
import { renderWithProviders } from "./setup";

vi.mock("@/lib/navigation", () => ({ goToApp: vi.fn(), goToLogin: vi.fn() }));

const stubLogin = (response: () => Response) => {
  const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
    void init;
    return input === "/api/auth/login" ? response() : Response.json({});
  });
  vi.stubGlobal("fetch", fetchMock);
  return () => fetchMock.mock.calls.filter(([input]) => input === "/api/auth/login");
};

describe("LoginForm", () => {
  it("explains invalid fields and sends nothing", async () => {
    const loginCalls = stubLogin(() => Response.json({}));
    const user = userEvent.setup();
    renderWithProviders(<LoginForm redirectTo="/" />);

    await user.type(screen.getByLabelText("Email"), "admin");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/full email address/));
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password.");
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(loginCalls()).toHaveLength(0);
  });

  it("shows a rejected sign-in, then continues after a correct one", async () => {
    let accept = false;
    const loginCalls = stubLogin(() =>
      accept
        ? Response.json({})
        : Response.json(
            { error: { code: "invalid_credentials", message: "The email or password is incorrect." } },
            { status: 401 },
          ),
    );
    const user = userEvent.setup();
    renderWithProviders(<LoginForm redirectTo="/requests/REQ-1001" />);

    await user.type(screen.getByLabelText("Email"), " admin@example.com ");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The email or password is incorrect.");

    accept = true;
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(goToApp).toHaveBeenCalledWith("/requests/REQ-1001"));
    expect(JSON.parse(String(loginCalls()[0]![1]?.body))).toEqual({ email: "admin@example.com", password: "secret" });
  });
});
