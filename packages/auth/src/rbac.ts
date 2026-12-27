export type AuthRole = "ADMIN" | "DEVELOPER" | "MEMBER" | "VIEWER";

export type Permission =
  | "workspace:read"
  | "workspace:write"
  | "workspace:delete"
  | "developers:manage"
  | "team:manage"
  | "analytics:read"
  | "activity:read"
  | "ai:use";

const ROLE_PERMISSIONS: Record<AuthRole, readonly Permission[]> = {
  ADMIN: [
    "workspace:read",
    "workspace:write",
    "workspace:delete",
    "developers:manage",
    "team:manage",
    "analytics:read",
    "activity:read",
    "ai:use",
  ],
  DEVELOPER: [
    "workspace:read",
    "workspace:write",
    "workspace:delete",
    "developers:manage",
    "analytics:read",
    "activity:read",
    "ai:use",
  ],
  MEMBER: [
    "workspace:read",
    "workspace:write",
    "analytics:read",
    "activity:read",
    "ai:use",
  ],
  VIEWER: ["workspace:read", "analytics:read", "activity:read"],
};

export function hasPermission(role: string | undefined, permission: Permission): boolean {
  if (!role) return false;
  const normalized = role.toUpperCase() as AuthRole;
  const allowed = ROLE_PERMISSIONS[normalized];
  if (!allowed) return false;
  return allowed.includes(permission);
}
