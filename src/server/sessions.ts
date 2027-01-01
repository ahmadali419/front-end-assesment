import { randomBytes } from "node:crypto";
import type { SessionInfo, User } from "@/lib/domain";
import { findUser } from "./users";

export class SessionStore {
  #sessions = new Map<string, { userId: string; expiresAt: number }>();
  #now: () => number;

  constructor(now: () => number = Date.now) {
    this.#now = now;
  }

  create(user: User, ttlMs: number): { token: string; expiresAt: number } {
    for (const [token, session] of this.#sessions) {
      if (session.expiresAt <= this.#now()) this.#sessions.delete(token);
    }
    const token = randomBytes(32).toString("base64url");
    const expiresAt = this.#now() + ttlMs;
    this.#sessions.set(token, { userId: user.id, expiresAt });
    return { token, expiresAt };
  }

  get(token: string | undefined): SessionInfo | null {
    if (!token) return null;
    const session = this.#sessions.get(token);
    if (!session) return null;
    const user = findUser(session.userId);
    if (session.expiresAt <= this.#now() || !user) {
      this.#sessions.delete(token);
      return null;
    }
    return { user, expiresAt: new Date(session.expiresAt).toISOString() };
  }

  destroy(token: string | undefined) {
    if (token) this.#sessions.delete(token);
  }
}
