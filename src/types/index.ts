export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'OFFICE_MANAGER' | 'MEMBER' | 'GUEST';

export interface UserRoleInfo {
  role: Role;
  scopeType: 'TENANT' | 'COMPLEX' | 'MOSQUE' | 'OFFICE';
  scopeId: string | null;
}

export interface AuthUser {
  userId: string;
  tenantId: string | null;
  email: string;
  roles: UserRoleInfo[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface DashboardStats {
  membersCount: number;
  mosquesCount: number;
  officesCount: number;
  tasksCompletionRate: number;
}

export interface ActivityItem {
  id: string;
  icon: 'user-plus' | 'calendar-event' | 'checkbox';
  text: string;
  createdAt: string;
}
