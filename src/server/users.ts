import { createHash, timingSafeEqual } from "node:crypto";
import type { User } from "@/lib/domain";

const TEST_ACCOUNTS: readonly { user: User; password: string }[] = [
  {
    user: { id: "usr-admin", name: "Alex Morgan", email: "admin@example.com", role: "operations_admin" },
    password: "Operations#2027",
  },
  {
    user: { id: "usr-viewer", name: "Robin Hale", email: "viewer@example.com", role: "viewer" },
    password: "Viewer#2027",
  },
];

const digest = (value: string) => createHash("sha256").update(value).digest();

export const verifyCredentials = (email: string, password: string): User | null => {
  const account = TEST_ACCOUNTS.find(({ user }) => user.email === email.trim().toLowerCase());
  const matches = timingSafeEqual(digest(password), digest(account?.password ?? "no-such-account"));
  return account && matches ? account.user : null;
};

export const findUser = (id: string): User | null => {
  return TEST_ACCOUNTS.find(({ user }) => user.id === id)?.user ?? null;
};
