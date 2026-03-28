import {
  LayoutDashboard, Package, ShoppingCart,
  BarChart2, Users, Settings, UserRound, ClipboardCheck,
} from 'lucide-react'

export const navItems = [
  { labelKey: 'dashboard',   path: '/dashboard',    icon: LayoutDashboard, roles: ['admin','doctor','staff'] },
  { labelKey: 'patients',    path: '/patients',     icon: UserRound,       roles: ['admin','doctor']         },
  { labelKey: 'inventory',   path: '/inventory',    icon: Package,         roles: ['admin','staff']          },
  { labelKey: 'sales',       path: '/sales',        icon: ShoppingCart,    roles: ['admin','staff']          },
  { labelKey: 'dailyReport', path: '/daily-report', icon: ClipboardCheck,  roles: ['admin','doctor','staff'] },
  { labelKey: 'reports',     path: '/reports',      icon: BarChart2,       roles: ['admin','doctor']         },
  { labelKey: 'users',       path: '/users',        icon: Users,           roles: ['admin']                  },
  { labelKey: 'settings',    path: '/settings',     icon: Settings,        roles: ['admin','doctor','staff'] },
]