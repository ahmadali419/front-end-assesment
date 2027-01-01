import { beforeEach, describe, expect, it } from "vitest";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { resetRuntime } from "@/server/runtime";
import { SessionStore } from "@/server/sessions";
import { findUser } from "@/server/users";
import { apiRequest } from "./helpers";

const ADMIN = { email: "admin@example.com", password: "Operations#2027" };

beforeEach(resetRuntime);

describe("auth API", () => {
  it("signs in, identifies the user, and revokes the session on sign-out", async () => {
    const response = await login(apiRequest("/auth/login", { method: "POST", body: ADMIN }));
    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Lax");
    const cookie = setCookie.split(";")[0];

    const current = await me(apiRequest("/auth/me", { cookie }));
    expect(current.status).toBe(200);
    expect((await current.json()).user.role).toBe("operations_admin");

    expect((await logout(apiRequest("/auth/logout", { method: "POST", cookie }))).status).toBe(204);
    expect((await me(apiRequest("/auth/me", { cookie }))).status).toBe(401);
  });

  it("rejects wrong credentials, malformed bodies and other origins", async () => {
    const attempt = (body: unknown, origin?: string) =>
      login(apiRequest("/auth/login", { method: "POST", body, origin }));
    expect((await attempt({ ...ADMIN, password: "wrong" })).status).toBe(401);
    expect((await attempt({ email: ADMIN.email })).status).toBe(400);
    expect((await attempt(ADMIN, "https://attacker.example")).status).toBe(403);
  });

  it("expires sessions", () => {
    let now = 1_000;
    const sessions = new SessionStore(() => now);
    const { token } = sessions.create(findUser("usr-viewer")!, 500);
    now = 1_499;
    expect(sessions.get(token)?.user.role).toBe("viewer");
    now = 1_500;
    expect(sessions.get(token)).toBe(null);
  });
});
