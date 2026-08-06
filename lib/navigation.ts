import { NavItem } from '@/types/layout';

export const navigationItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    iconName: 'LayoutDashboard',
    category: 'core',
  },
  {
    title: 'Sales Management',
    href: '/sales',
    iconName: 'TrendingUp',
    badge: 'Sales',
    category: 'core',
  },
  {
    title: 'Products',
    href: '/inventory/products',
    iconName: 'Package',
    category: 'operations',
  },
  {
    title: 'Inventory Stock',
    href: '/inventory',
    iconName: 'Boxes',
    badge: 'Multi-Unit',
    category: 'operations',
  },
  {
    title: 'Customers & Debtors',
    href: '/customers',
    iconName: 'Users',
    category: 'operations',
  },
  {
    title: 'Suppliers',
    href: '/suppliers',
    iconName: 'Truck',
    category: 'operations',
  },
  {
    title: 'Purchases',
    href: '/purchases',
    iconName: 'ShoppingBag',
    category: 'operations',
  },
  {
    title: 'Finance & Expenses',
    href: '/finance',
    iconName: 'Receipt',
    badge: 'P&L',
    category: 'operations',
  },
  {
    title: 'Reports & Analytics',
    href: '/reports',
    iconName: 'BarChart3',
    category: 'management',
  },
  {
    title: 'Staff & Roles',
    href: '/staff',
    iconName: 'UserCheck',
    category: 'management',
  },
  {
    title: 'Offline & Sync',
    href: '/offline',
    iconName: 'Wifi',
    badge: 'Offline',
    category: 'system',
  },
  {
    title: 'Notifications',
    href: '/notifications',
    iconName: 'Bell',
    badge: '3',
    category: 'system',
  },
  {
    title: 'Settings',
    href: '/settings',
    iconName: 'Settings',
    category: 'system',
  },
];
