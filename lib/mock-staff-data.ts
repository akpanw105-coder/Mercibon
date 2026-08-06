export type RoleType =
  | 'Owner'
  | 'Administrator'
  | 'Store Manager'
  | 'Cashier'
  | 'Inventory Officer'
  | 'Sales Representative'
  | 'Procurement Officer'
  | 'Finance Officer'
  | 'Viewer';

export type EmploymentStatus =
  | 'Active'
  | 'Inactive'
  | 'On Duty'
  | 'Off Duty'
  | 'On Leave'
  | 'Pending Invitation';

export type EmploymentType = 'Full-Time' | 'Part-Time' | 'Contract' | 'Shift-Worker';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  jobTitle: string;
  role: RoleType;
  branch: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  dateJoined: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  attendanceStats: {
    present: number;
    absent: number;
    late: number;
    onLeave: number;
    attendanceRate: number; // e.g. 96%
  };
  performanceScore: {
    salesVolume: number; // in NGN
    inventoryAccuracy: number; // e.g. 98%
    tasksCompleted: number;
    overallRating: number; // 1-5 or percentage e.g. 4.8
    lastActive: string;
  };
  notes?: string;
}

export interface RoleDefinition {
  id: string;
  name: RoleType;
  description: string;
  assignedStaffCount: number;
  permissionCount: number;
  badgeColor: string;
}

export type PermissionAction = 'View' | 'Create' | 'Edit' | 'Delete' | 'Approve' | 'Export';

export type SystemModule =
  | 'Dashboard'
  | 'Inventory'
  | 'Products'
  | 'Sales'
  | 'POS'
  | 'Purchases'
  | 'Customers'
  | 'Suppliers'
  | 'Reports'
  | 'Finance'
  | 'Offline Sync'
  | 'Settings'
  | 'Staff';

export interface PermissionMatrixRow {
  module: SystemModule;
  permissionsByRole: Record<RoleType, Record<PermissionAction, boolean>>;
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  role: RoleType;
  date: string;
  clockIn: string;
  clockOut: string;
  workingHours: number;
  status: 'Present' | 'Late' | 'Absent' | 'On Leave';
  branch: string;
  notes?: string;
}

export interface ShiftSchedule {
  id: string;
  shiftName: 'Morning Shift' | 'Afternoon Shift' | 'Evening Shift' | 'Weekend Shift';
  timeSlot: string;
  department: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
  date: string;
  assignedStaff: {
    id: string;
    name: string;
    role: RoleType;
  }[];
}

export interface StaffActivityLog {
  id: string;
  staffId: string;
  staffName: string;
  role: RoleType;
  action: string;
  module: SystemModule;
  timestamp: string;
  ipAddress: string;
  details: string;
}

// -------------------------------------------------------------
// MOCK DATA SETS FOR MERCIBON VENTURES (CALABAR, CROSS RIVER STATE)
// -------------------------------------------------------------

export const mockStaffList: StaffMember[] = [
  {
    id: 'STF-001',
    name: 'Mercy Edet John',
    email: 'mercy.john@mercibonventures.com',
    phone: '+234 803 445 1122',
    address: '14 Etim Edem Park Road, Calabar, Cross River State',
    department: 'Executive',
    jobTitle: 'Managing Director & Founder',
    role: 'Owner',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2019-03-15',
    emergencyContact: {
      name: 'Edet John',
      relationship: 'Spouse',
      phone: '+234 802 111 4455',
    },
    attendanceStats: {
      present: 148,
      absent: 0,
      late: 1,
      onLeave: 2,
      attendanceRate: 99.3,
    },
    performanceScore: {
      salesVolume: 45800000,
      inventoryAccuracy: 99.5,
      tasksCompleted: 340,
      overallRating: 5.0,
      lastActive: 'Just now',
    },
    notes: 'Business proprietor with overarching system authority across all depot branches.',
  },
  {
    id: 'STF-002',
    name: 'Chinedu Eze',
    email: 'chinedu.eze@mercibonventures.com',
    phone: '+234 806 332 8899',
    address: '42 Marian Road, Calabar, Cross River State',
    department: 'Operations',
    jobTitle: 'General Operations Manager',
    role: 'Administrator',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2020-06-01',
    emergencyContact: {
      name: 'Grace Eze',
      relationship: 'Sister',
      phone: '+234 803 777 9900',
    },
    attendanceStats: {
      present: 142,
      absent: 1,
      late: 3,
      onLeave: 4,
      attendanceRate: 97.2,
    },
    performanceScore: {
      salesVolume: 28500000,
      inventoryAccuracy: 97.8,
      tasksCompleted: 285,
      overallRating: 4.8,
      lastActive: '5 minutes ago',
    },
    notes: 'Handles overall depot logistics, staff shifts, and branch reconciliation.',
  },
  {
    id: 'STF-003',
    name: 'Effiong Bassey',
    email: 'effiong.bassey@mercibonventures.com',
    phone: '+234 802 991 3344',
    address: '8 Watt Market Street, Calabar, Cross River State',
    department: 'Store Management',
    jobTitle: 'Store & Stock Controller',
    role: 'Store Manager',
    branch: 'Watt Market Annex, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2021-01-10',
    emergencyContact: {
      name: 'Mary Bassey',
      relationship: 'Wife',
      phone: '+234 805 222 3311',
    },
    attendanceStats: {
      present: 139,
      absent: 2,
      late: 4,
      onLeave: 5,
      attendanceRate: 95.8,
    },
    performanceScore: {
      salesVolume: 18200000,
      inventoryAccuracy: 98.2,
      tasksCompleted: 210,
      overallRating: 4.7,
      lastActive: '12 minutes ago',
    },
    notes: 'Oversees daily sales, cash register closing, and stock auditing at Watt Market.',
  },
  {
    id: 'STF-004',
    name: 'Blessing Okon',
    email: 'blessing.okon@mercibonventures.com',
    phone: '+234 813 554 9922',
    address: '22 Ndidem Usang Iso Road, Calabar',
    department: 'Sales & POS',
    jobTitle: 'Head POS Cashier',
    role: 'Cashier',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2022-04-18',
    emergencyContact: {
      name: 'Joseph Okon',
      relationship: 'Brother',
      phone: '+234 808 444 6677',
    },
    attendanceStats: {
      present: 145,
      absent: 0,
      late: 2,
      onLeave: 3,
      attendanceRate: 98.6,
    },
    performanceScore: {
      salesVolume: 32400000,
      inventoryAccuracy: 96.5,
      tasksCompleted: 450,
      overallRating: 4.9,
      lastActive: '1 minute ago',
    },
    notes: 'Top performing cashier managing walk-in retail commodity orders and POS transactions.',
  },
  {
    id: 'STF-005',
    name: 'Ibrahim Musa',
    email: 'ibrahim.musa@mercibonventures.com',
    phone: '+234 803 772 1100',
    address: '15 Bogobiri Street, Calabar, Cross River State',
    department: 'Warehouse & Logistics',
    jobTitle: 'Depot Warehouse Officer',
    role: 'Inventory Officer',
    branch: 'Bogobiri Depot, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2021-08-20',
    emergencyContact: {
      name: 'Aisha Musa',
      relationship: 'Wife',
      phone: '+234 806 112 3344',
    },
    attendanceStats: {
      present: 140,
      absent: 3,
      late: 1,
      onLeave: 6,
      attendanceRate: 96.1,
    },
    performanceScore: {
      salesVolume: 0,
      inventoryAccuracy: 99.1,
      tasksCompleted: 310,
      overallRating: 4.8,
      lastActive: '30 minutes ago',
    },
    notes: 'Manages wholesale grain bags (garri, rice, beans) and oil jerrican intake.',
  },
  {
    id: 'STF-006',
    name: 'Anietie Akpan',
    email: 'anietie.akpan@mercibonventures.com',
    phone: '+234 812 443 2211',
    address: '30 Target Road, Calabar',
    department: 'Sales & POS',
    jobTitle: 'Wholesale Sales Representative',
    role: 'Sales Representative',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'Off Duty',
    dateJoined: '2023-02-01',
    emergencyContact: {
      name: 'Emmanuel Akpan',
      relationship: 'Father',
      phone: '+234 803 665 4433',
    },
    attendanceStats: {
      present: 135,
      absent: 4,
      late: 5,
      onLeave: 6,
      attendanceRate: 93.7,
    },
    performanceScore: {
      salesVolume: 19800000,
      inventoryAccuracy: 94.0,
      tasksCompleted: 195,
      overallRating: 4.4,
      lastActive: 'Yesterday',
    },
    notes: 'Handles major hotel and restaurant bulk egg crate and palm oil contracts.',
  },
  {
    id: 'STF-007',
    name: 'Victoria Asuquo',
    email: 'victoria.asuquo@mercibonventures.com',
    phone: '+234 805 119 4488',
    address: '5 Diamond Hill, Calabar',
    department: 'Procurement',
    jobTitle: 'Agricultural Commodities Buyer',
    role: 'Procurement Officer',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'On Duty',
    dateJoined: '2022-10-10',
    emergencyContact: {
      name: 'Patrick Asuquo',
      relationship: 'Spouse',
      phone: '+234 802 887 9900',
    },
    attendanceStats: {
      present: 141,
      absent: 1,
      late: 2,
      onLeave: 4,
      attendanceRate: 97.9,
    },
    performanceScore: {
      salesVolume: 0,
      inventoryAccuracy: 97.5,
      tasksCompleted: 175,
      overallRating: 4.6,
      lastActive: '18 minutes ago',
    },
    notes: 'Negotiates supply prices for poultry farms (eggs) and millers (garri, palm oil).',
  },
  {
    id: 'STF-008',
    name: 'Gabriel Offiong',
    email: 'gabriel.offiong@mercibonventures.com',
    phone: '+234 803 998 7766',
    address: '18 Mary Slessor Avenue, Calabar',
    department: 'Finance & Accounts',
    jobTitle: 'Chief Credit & Ledger Accountant',
    role: 'Finance Officer',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Full-Time',
    status: 'On Leave',
    dateJoined: '2021-11-05',
    emergencyContact: {
      name: 'Theresa Offiong',
      relationship: 'Wife',
      phone: '+234 806 333 2211',
    },
    attendanceStats: {
      present: 130,
      absent: 2,
      late: 1,
      onLeave: 15,
      attendanceRate: 97.8,
    },
    performanceScore: {
      salesVolume: 0,
      inventoryAccuracy: 99.8,
      tasksCompleted: 230,
      overallRating: 4.9,
      lastActive: '3 days ago',
    },
    notes: 'Manages debtor balances, bank statement reconciliations, and supplier payables.',
  },
  {
    id: 'STF-009',
    name: 'Kufre Utin',
    email: 'kufre.utin@mercibonventures.com',
    phone: '+234 814 667 0099',
    address: '12 Ekpo Abasi Street, Calabar',
    department: 'Audit & Compliance',
    jobTitle: 'External Operations Auditor',
    role: 'Viewer',
    branch: 'Etim Edem Park Main Store, Calabar',
    employmentType: 'Contract',
    status: 'Active',
    dateJoined: '2024-01-15',
    emergencyContact: {
      name: 'Ruth Utin',
      relationship: 'Sister',
      phone: '+234 802 554 1122',
    },
    attendanceStats: {
      present: 45,
      absent: 0,
      late: 0,
      onLeave: 0,
      attendanceRate: 100.0,
    },
    performanceScore: {
      salesVolume: 0,
      inventoryAccuracy: 100.0,
      tasksCompleted: 80,
      overallRating: 4.9,
      lastActive: '2 hours ago',
    },
    notes: 'Read-only access for stock auditing and monthly financial statements verification.',
  },
  {
    id: 'STF-010',
    name: 'Nseobong Eyo',
    email: 'nseobong.eyo@gmail.com',
    phone: '+234 802 776 5544',
    address: '3 Calabar Road, Calabar',
    department: 'Sales & POS',
    jobTitle: 'Junior POS Operator',
    role: 'Cashier',
    branch: 'Watt Market Annex, Calabar',
    employmentType: 'Shift-Worker',
    status: 'Pending Invitation',
    dateJoined: '2026-07-28',
    emergencyContact: {
      name: 'Dominic Eyo',
      relationship: 'Uncle',
      phone: '+234 803 222 1199',
    },
    attendanceStats: {
      present: 5,
      absent: 0,
      late: 0,
      onLeave: 0,
      attendanceRate: 100.0,
    },
    performanceScore: {
      salesVolume: 1250000,
      inventoryAccuracy: 95.0,
      tasksCompleted: 35,
      overallRating: 4.2,
      lastActive: 'Invited',
    },
    notes: 'New hire for afternoon shift at Watt Market branch.',
  },
];

export const mockRolesList: RoleDefinition[] = [
  {
    id: 'ROL-001',
    name: 'Owner',
    description: 'Full system authority over store operations, financial ledgers, staff access, and configuration.',
    assignedStaffCount: 1,
    permissionCount: 78,
    badgeColor: 'purple',
  },
  {
    id: 'ROL-002',
    name: 'Administrator',
    description: 'Operational lead supervising store activities, inventory pricing, and customer debt limits.',
    assignedStaffCount: 1,
    permissionCount: 68,
    badgeColor: 'indigo',
  },
  {
    id: 'ROL-003',
    name: 'Store Manager',
    description: 'Branch manager conducting stock intake, cashier supervisor, and draft purchase order initiator.',
    assignedStaffCount: 1,
    permissionCount: 52,
    badgeColor: 'blue',
  },
  {
    id: 'ROL-004',
    name: 'Cashier',
    description: 'Front-desk POS operator handling walk-in checkout, cash/transfer receipts, and customer lookup.',
    assignedStaffCount: 2,
    permissionCount: 24,
    badgeColor: 'emerald',
  },
  {
    id: 'ROL-005',
    name: 'Inventory Officer',
    description: 'Warehouse handler managing bag stock intake, damage logs (cracked eggs, leaked oil), and physical counts.',
    assignedStaffCount: 1,
    permissionCount: 30,
    badgeColor: 'amber',
  },
  {
    id: 'ROL-006',
    name: 'Sales Representative',
    description: 'Field & wholesale customer account manager logging wholesale orders and customer credit requests.',
    assignedStaffCount: 1,
    permissionCount: 28,
    badgeColor: 'cyan',
  },
  {
    id: 'ROL-007',
    name: 'Procurement Officer',
    description: 'Vendor relationship manager negotiating commodity prices, raising POs, and logging supplier receipts.',
    assignedStaffCount: 1,
    permissionCount: 34,
    badgeColor: 'teal',
  },
  {
    id: 'ROL-008',
    name: 'Finance Officer',
    description: 'Ledger accountant managing expense approvals, debt collection tracking, and profit reports.',
    assignedStaffCount: 1,
    permissionCount: 42,
    badgeColor: 'rose',
  },
  {
    id: 'ROL-009',
    name: 'Viewer',
    description: 'Read-only access for external auditors or investors to view reports and stock levels without edit rights.',
    assignedStaffCount: 1,
    permissionCount: 14,
    badgeColor: 'slate',
  },
];

export const mockPermissionMatrix: PermissionMatrixRow[] = [
  {
    module: 'Dashboard',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Store Manager': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Cashier: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Inventory',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Sales Representative': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: true },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Products',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: true },
      Cashier: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: false, Edit: true, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'POS',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: true },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Viewer: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'Sales',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: true },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Purchases',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Customers',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: true },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: true, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'Suppliers',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: false, Export: true },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Finance Officer': { View: true, Create: false, Edit: true, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'Reports',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Store Manager': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
      'Finance Officer': { View: true, Create: true, Edit: false, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Finance',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: true },
    },
  },
  {
    module: 'Offline Sync',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      'Store Manager': { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      Cashier: { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: true, Create: true, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'Settings',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Store Manager': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      Viewer: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
  {
    module: 'Staff',
    permissionsByRole: {
      Owner: { View: true, Create: true, Edit: true, Delete: true, Approve: true, Export: true },
      Administrator: { View: true, Create: true, Edit: true, Delete: false, Approve: true, Export: true },
      'Store Manager': { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      Cashier: { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Inventory Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Sales Representative': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Procurement Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      'Finance Officer': { View: false, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
      Viewer: { View: true, Create: false, Edit: false, Delete: false, Approve: false, Export: false },
    },
  },
];

export const mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: 'ATT-1001',
    staffId: 'STF-001',
    staffName: 'Mercy Edet John',
    role: 'Owner',
    date: '2026-08-02',
    clockIn: '07:25 AM',
    clockOut: '—',
    workingHours: 7.5,
    status: 'Present',
    branch: 'Etim Edem Park Main Store, Calabar',
  },
  {
    id: 'ATT-1002',
    staffId: 'STF-002',
    staffName: 'Chinedu Eze',
    role: 'Administrator',
    date: '2026-08-02',
    clockIn: '07:40 AM',
    clockOut: '—',
    workingHours: 7.2,
    status: 'Present',
    branch: 'Etim Edem Park Main Store, Calabar',
  },
  {
    id: 'ATT-1003',
    staffId: 'STF-003',
    staffName: 'Effiong Bassey',
    role: 'Store Manager',
    date: '2026-08-02',
    clockIn: '07:50 AM',
    clockOut: '—',
    workingHours: 7.0,
    status: 'Present',
    branch: 'Watt Market Annex, Calabar',
  },
  {
    id: 'ATT-1004',
    staffId: 'STF-004',
    staffName: 'Blessing Okon',
    role: 'Cashier',
    date: '2026-08-02',
    clockIn: '07:30 AM',
    clockOut: '—',
    workingHours: 7.4,
    status: 'Present',
    branch: 'Etim Edem Park Main Store, Calabar',
  },
  {
    id: 'ATT-1005',
    staffId: 'STF-005',
    staffName: 'Ibrahim Musa',
    role: 'Inventory Officer',
    date: '2026-08-02',
    clockIn: '08:15 AM',
    clockOut: '—',
    workingHours: 6.5,
    status: 'Late',
    branch: 'Bogobiri Depot, Calabar',
    notes: 'Traffic delay along Marian Road',
  },
  {
    id: 'ATT-1006',
    staffId: 'STF-006',
    staffName: 'Anietie Akpan',
    role: 'Sales Representative',
    date: '2026-08-02',
    clockIn: '—',
    clockOut: '—',
    workingHours: 0,
    status: 'Absent',
    branch: 'Etim Edem Park Main Store, Calabar',
    notes: 'Field client visit scheduled without physical clock-in',
  },
  {
    id: 'ATT-1007',
    staffId: 'STF-007',
    staffName: 'Victoria Asuquo',
    role: 'Procurement Officer',
    date: '2026-08-02',
    clockIn: '07:55 AM',
    clockOut: '—',
    workingHours: 6.9,
    status: 'Present',
    branch: 'Etim Edem Park Main Store, Calabar',
  },
  {
    id: 'ATT-1008',
    staffId: 'STF-008',
    staffName: 'Gabriel Offiong',
    role: 'Finance Officer',
    date: '2026-08-02',
    clockIn: '—',
    clockOut: '—',
    workingHours: 0,
    status: 'On Leave',
    branch: 'Etim Edem Park Main Store, Calabar',
    notes: 'Approved annual leave (Aug 01 - Aug 15)',
  },
];

export const mockShchedules: ShiftSchedule[] = [
  {
    id: 'SFT-01',
    shiftName: 'Morning Shift',
    timeSlot: '07:30 AM - 03:30 PM',
    department: 'Sales & Operations',
    status: 'In Progress',
    date: '2026-08-02',
    assignedStaff: [
      { id: 'STF-001', name: 'Mercy Edet John', role: 'Owner' },
      { id: 'STF-004', name: 'Blessing Okon', role: 'Cashier' },
      { id: 'STF-002', name: 'Chinedu Eze', role: 'Administrator' },
      { id: 'STF-007', name: 'Victoria Asuquo', role: 'Procurement Officer' },
    ],
  },
  {
    id: 'SFT-02',
    shiftName: 'Morning Shift',
    timeSlot: '07:30 AM - 03:30 PM',
    department: 'Warehouse & Grain Intake',
    status: 'In Progress',
    date: '2026-08-02',
    assignedStaff: [
      { id: 'STF-005', name: 'Ibrahim Musa', role: 'Inventory Officer' },
      { id: 'STF-003', name: 'Effiong Bassey', role: 'Store Manager' },
    ],
  },
  {
    id: 'SFT-03',
    shiftName: 'Afternoon Shift',
    timeSlot: '03:00 PM - 09:00 PM',
    department: 'Sales & POS',
    status: 'Scheduled',
    date: '2026-08-02',
    assignedStaff: [
      { id: 'STF-006', name: 'Anietie Akpan', role: 'Sales Representative' },
      { id: 'STF-010', name: 'Nseobong Eyo', role: 'Cashier' },
    ],
  },
  {
    id: 'SFT-04',
    shiftName: 'Weekend Shift',
    timeSlot: '08:00 AM - 06:00 PM',
    department: 'Wholesale & Retail Depot',
    status: 'Scheduled',
    date: '2026-08-08',
    assignedStaff: [
      { id: 'STF-003', name: 'Effiong Bassey', role: 'Store Manager' },
      { id: 'STF-004', name: 'Blessing Okon', role: 'Cashier' },
    ],
  },
];

export const mockStaffActivities: StaffActivityLog[] = [
  {
    id: 'ACT-901',
    staffId: 'STF-004',
    staffName: 'Blessing Okon',
    role: 'Cashier',
    action: 'Logged Into POS',
    module: 'POS',
    timestamp: '2026-08-02 07:31 AM',
    ipAddress: '192.168.1.101',
    details: 'Opened POS Terminal 1 drawer with opening cash float ₦50,000.',
  },
  {
    id: 'ACT-902',
    staffId: 'STF-004',
    staffName: 'Blessing Okon',
    role: 'Cashier',
    action: 'Created Sale',
    module: 'Sales',
    timestamp: '2026-08-02 08:14 AM',
    ipAddress: '192.168.1.101',
    details: 'Completed retail sale INV-2026-088 for 5 crates of eggs (₦18,500).',
  },
  {
    id: 'ACT-903',
    staffId: 'STF-005',
    staffName: 'Ibrahim Musa',
    role: 'Inventory Officer',
    action: 'Updated Inventory',
    module: 'Inventory',
    timestamp: '2026-08-02 08:45 AM',
    ipAddress: '192.168.1.104',
    details: 'Logged intake of 50 bags of White Garri from Ogoja supplier.',
  },
  {
    id: 'ACT-904',
    staffId: 'STF-002',
    staffName: 'Chinedu Eze',
    role: 'Administrator',
    action: 'Approved Expense',
    module: 'Finance',
    timestamp: '2026-08-02 09:10 AM',
    ipAddress: '192.168.1.102',
    details: 'Approved generator fuel voucher EXP-402 (₦35,000).',
  },
  {
    id: 'ACT-905',
    staffId: 'STF-007',
    staffName: 'Victoria Asuquo',
    role: 'Procurement Officer',
    action: 'Received Purchase',
    module: 'Purchases',
    timestamp: '2026-08-02 09:30 AM',
    ipAddress: '192.168.1.105',
    details: 'Generated Goods Received Note GRN-109 for 20 jerricans of Palm Oil.',
  },
  {
    id: 'ACT-906',
    staffId: 'STF-001',
    staffName: 'Mercy Edet John',
    role: 'Owner',
    action: 'Generated Report',
    module: 'Reports',
    timestamp: '2026-08-02 10:00 AM',
    ipAddress: '192.168.1.100',
    details: 'Exported monthly Profit & Loss financial audit statement.',
  },
  {
    id: 'ACT-907',
    staffId: 'STF-003',
    staffName: 'Effiong Bassey',
    role: 'Store Manager',
    action: 'Synced Offline Queue',
    module: 'Offline Sync',
    timestamp: '2026-08-02 10:20 AM',
    ipAddress: '192.168.1.103',
    details: 'Triggered manual sync of 12 pending POS transactions.',
  },
  {
    id: 'ACT-908',
    staffId: 'STF-002',
    staffName: 'Chinedu Eze',
    role: 'Administrator',
    action: 'Edited Customer',
    module: 'Customers',
    timestamp: '2026-08-02 10:45 AM',
    ipAddress: '192.168.1.102',
    details: 'Updated credit limit for Calabar Grand Hotel to ₦5,000,000.',
  },
];
