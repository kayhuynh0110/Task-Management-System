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

export interface IPermission {
  id: string;
  role: string;
  resource: PermissionResource;
  action: PermissionAction;
  createdAt: Date;
}

