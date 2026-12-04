export const USER_ROLES = ["administrator", "operator", "viewer"] as const;
export type UserRole = typeof USER_ROLES[number];

export const ROLE_PERMISSIONS: Record<UserRole, readonly string[]> = {
  administrator: ["users:manage", "workflows:read", "workflows:configure", "runs:create", "runs:read", "runs:cancel", "runs:retry"],
  operator: ["workflows:read", "runs:create", "runs:read", "runs:cancel", "runs:retry"],
  viewer: ["workflows:read", "runs:read"]
};

export function hasPermission(role: UserRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
