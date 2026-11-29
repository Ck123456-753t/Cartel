export const ADMIN_PORTAL_ROLES = Object.freeze(['manager', 'admin', 'owner']);
export const STANDARD_LOGIN_ROLES = Object.freeze(['customer', 'support', 'cashier', 'rider', 'packer', 'inventory_manager']);

export function canAccessLoginPortal(role, portal) {
  if (portal === 'admin') return ADMIN_PORTAL_ROLES.includes(role);
  if (portal === 'standard') return STANDARD_LOGIN_ROLES.includes(role);
  return false;
}