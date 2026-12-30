type Permission = Record<string, string[]>;

const grants = (permission: Permission, resource: string, actions: string[]) =>
  actions.some((action) => permission[resource]?.includes(action));

/** Whether a role could be used to make someone an administrator. */
export const givesAwayControl = (permission: Permission) =>
  grants(permission, 'invitation', ['create']) || grants(permission, 'member', ['update']);

/** Giving roles or changing them means choosing from a list, so those people may also see it. */
export const withRolesVisible = (permission: Permission): Permission => {
  const needsRoles =
    givesAwayControl(permission) || grants(permission, 'ac', ['create', 'update', 'delete']);
  if (!needsRoles || permission.ac?.includes('read')) {
    return permission;
  }
  return { ...permission, ac: ['read', ...(permission.ac ?? [])] };
};
