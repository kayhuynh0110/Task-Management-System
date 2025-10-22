import { UserRole } from '../interfaces/user.interface';

export interface CreateUserDto {
  email: string;
  username: string;
  password: string;
  role: UserRole;
  organizationId: string;
}

export interface UpdateUserDto {
  email?: string;
  username?: string;
  role?: UserRole;
}

export interface UserResponseDto {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

