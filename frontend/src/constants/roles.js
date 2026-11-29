export const ROLES = { customer: 'Customer', support: 'Support', cashier: 'Cashier', rider: 'Delivery rider', packer: 'Packer', inventory_manager: 'Inventory manager', manager: 'Manager', admin: 'Administrator', owner: 'Owner' };
export const STAFF_ROLES = ['support','cashier','rider','packer','inventory_manager','manager','admin','owner'];
export const WORKER_ROLES = ['support','cashier','packer','inventory_manager','manager','admin','owner'];
export const ADMIN_ROLES = ['manager','admin','owner'];

export const ROLE_PORTALS = [
  { role: 'customer', label: 'Customer', slug: 'customer', loginPath: '/customer/login', homePath: '/customer', appName: 'Shallom Shops · Customer', shortName: 'Shallom Customer', themeColor: '#506454', accent: '#506454', iconLetter: 'C' },
  { role: 'support', label: 'Support', slug: 'support', loginPath: '/support/login', homePath: '/worker', appName: 'Shallom Shops · Support', shortName: 'Shallom Support', themeColor: '#426b83', accent: '#426b83', iconLetter: 'S' },
  { role: 'cashier', label: 'Cashier', slug: 'cashier', loginPath: '/cashier/login', homePath: '/worker', appName: 'Shallom Shops · Cashier', shortName: 'Shallom Cashier', themeColor: '#80613c', accent: '#80613c', iconLetter: 'C' },
  { role: 'rider', label: 'Delivery rider', slug: 'rider', loginPath: '/rider/login', homePath: '/rider', appName: 'Shallom Shops · Rider', shortName: 'Shallom Rider', themeColor: '#28756b', accent: '#28756b', iconLetter: 'R' },
  { role: 'packer', label: 'Packer', slug: 'packer', loginPath: '/packer/login', homePath: '/worker', appName: 'Shallom Shops · Packer', shortName: 'Shallom Packer', themeColor: '#9a5c52', accent: '#9a5c52', iconLetter: 'P' },
  { role: 'inventory_manager', label: 'Inventory manager', slug: 'inventory-manager', loginPath: '/inventory-manager/login', homePath: '/worker', appName: 'Shallom Shops · Inventory', shortName: 'Shallom Inventory', themeColor: '#657347', accent: '#657347', iconLetter: 'I' },
  { role: 'manager', label: 'Manager', slug: 'manager', loginPath: '/manager/login', homePath: '/admin', appName: 'Shallom Shops · Manager', shortName: 'Shallom Manager', themeColor: '#66558b', accent: '#66558b', iconLetter: 'M' },
  { role: 'admin', label: 'Administrator', slug: 'admin', loginPath: '/admin/login', homePath: '/admin', appName: 'Shallom Shops · Admin', shortName: 'Shallom Admin', themeColor: '#33483a', accent: '#33483a', iconLetter: 'A' },
  { role: 'owner', label: 'Owner', slug: 'owner', loginPath: '/owner/login', homePath: '/owner', appName: 'Shallom Shops · Owner', shortName: 'Shallom Owner', themeColor: '#493c32', accent: '#493c32', iconLetter: 'O' },
];

export function portalForRole(role) {
  return ROLE_PORTALS.find(portal => portal.role === role);
}