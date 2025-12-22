export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  otp?: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'OFFICER' | 'STAFF';
  department?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: number;
}