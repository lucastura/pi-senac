import {
  Package, Users, Settings, UserRound, ClipboardList, Pill,
} from 'lucide-react'

export const navItems = [
  { labelKey: 'patients',    path: '/patients',     icon: UserRound,    roles: ['admin','doctor']         },
  { labelKey: 'dispense',    path: '/dispense',     icon: Pill,         roles: ['admin','doctor','staff'] },
  { labelKey: 'inventory',   path: '/inventory',    icon: Package,      roles: ['admin','staff']          },
  { labelKey: 'dailyReport', path: '/daily-report', icon: ClipboardList,roles: ['admin','doctor','staff'] },
  { labelKey: 'users',       path: '/users',        icon: Users,        roles: ['admin']                  },
  { labelKey: 'settings',    path: '/settings',     icon: Settings,     roles: ['admin','doctor','staff'] },
]
