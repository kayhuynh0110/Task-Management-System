import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import {
  PermissionAction,
  PermissionResource,
  UserRole,
} from '@turbovets-taskmgr/data';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'text',
    enum: UserRole,
  })
  role: UserRole;

  @Column({
    type: 'text',
    enum: PermissionResource,
  })
  resource: PermissionResource;

  @Column({
    type: 'text',
    enum: PermissionAction,
  })
  action: PermissionAction;

  @CreateDateColumn()
  createdAt: Date;
}

