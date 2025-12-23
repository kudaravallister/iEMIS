export interface User {
  id: number;
  loginId: string;
  userRole: string;
  name: string;
  email: string;
  isLocked: boolean;
  readOnly: boolean;
  status: 'Active' | 'Inactive' | 'Pending';
}

export const USER_ROLES = [
  'Admin',
  'Manager',
  'Operator',
  'Viewer'
] as const;