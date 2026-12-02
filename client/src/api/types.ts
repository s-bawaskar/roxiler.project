export type Role = 'ADMIN' | 'USER' | 'OWNER';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  address: string;
  role: Role;
}

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  address: string;
  role: Role;
}

export interface AdminUserDetail extends AdminUserRow {
  rating?: number | null;
  ownedStore?: { id: number; name: string } | null;
}

export interface AdminStoreRow {
  id: number;
  name: string;
  email: string;
  address: string;
  rating: number | null;
}

export interface UserStoreRow {
  id: number;
  name: string;
  address: string;
  rating: number | null;
  ratingCount: number;
  myRating: number | null;
}

export interface Rater {
  id: number;
  name: string;
  email: string;
  address: string;
  value: number;
  updatedAt: string;
}

export interface OwnerDashboard {
  store: { id: number; name: string; address: string };
  averageRating: number | null;
  ratingCount: number;
  raters: Rater[];
}

export type Order = 'asc' | 'desc';

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'System Administrator',
  USER: 'Normal User',
  OWNER: 'Store Owner',
};

export const HOME_BY_ROLE: Record<Role, string> = {
  ADMIN: '/admin',
  USER: '/stores',
  OWNER: '/owner',
};
