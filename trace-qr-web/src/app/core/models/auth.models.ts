export type Role = 'admin' | 'user';
export interface LoginRes { access_token: string }
export interface Me {
  id: number;
  email: string;
  fullName: string;
  role: string;   
  createdAt?: string | Date;
}

