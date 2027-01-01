import type { Role } from "./domain";

export type Permission = "request:read" | "request:cancel";

const GRANTS: Record<Role, readonly Permission[]> = {
  operations_admin: ["request:read", "request:cancel"],
  viewer: ["request:read"],
};

export const can = (role: Role, permission: Permission): boolean => {
  return GRANTS[role].includes(permission);
};

export const ROLE_LABELS: Record<Role, string> = {
  operations_admin: "Operations Admin",
  viewer: "Read-only Viewer",
};
