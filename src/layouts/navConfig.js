import {
  LayoutDashboard, Package, ShoppingCart,
  BarChart2, Users, Settings,
} from 'lucide-react'

export const navItems = [
  { labelKey: 'dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin','doctor','staff'] },
  { labelKey: 'inventory', path: '/inventory', icon: Package,         roles: ['admin','staff']          },
  { labelKey: 'sales',     path: '/sales',     icon: ShoppingCart,    roles: ['admin','staff']          },
  { labelKey: 'reports',   path: '/reports',   icon: BarChart2,       roles: ['admin','doctor']         },
  { labelKey: 'users',     path: '/users',     icon: Users,           roles: ['admin']                  },
  { labelKey: 'settings',  path: '/settings',  icon: Settings,        roles: ['admin','doctor','staff'] },
]