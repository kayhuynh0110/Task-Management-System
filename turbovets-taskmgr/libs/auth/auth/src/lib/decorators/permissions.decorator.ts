import { SetMetadata } from '@nestjs/common';

export enum PermissionAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export enum PermissionResource {
  TASK = 'TASK',
  USER = 'USER',
  ORGANIZATION = 'ORGANIZATION',
  AUDIT_LOG = 'AUDIT_LOG',
}

export interface RequiredPermission {
  resource: PermissionResource;
  action: PermissionAction;
}

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: RequiredPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

