export interface NavItem {
  title: string;
  href: string;
  iconName: string;
  badge?: string;
  category?: 'core' | 'operations' | 'management' | 'system';
}

export interface BusinessBranding {
  businessName: string;
  systemTitle: string;
  storeName: string;
  branchName: string;
  logoLetter: string;
  version: string;
  currency: string;
}

export interface UserProfileInfo {
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Store Manager' | 'Cashier' | 'Inventory Officer';
  branch: string;
  avatarUrl?: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}
