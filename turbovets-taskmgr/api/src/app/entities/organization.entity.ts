import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';
import { AuditLog } from './audit-log.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true, type: 'uuid' })
  parentOrganizationId: string | null;

  @ManyToOne(() => Organization, (org) => org.childOrganizations, {
    nullable: true,
  })
  @JoinColumn({ name: 'parentOrganizationId' })
  parentOrganization: Organization | null;

  @OneToMany(() => Organization, (org) => org.parentOrganization)
  childOrganizations: Organization[];

  @Column({ default: 1 })
  level: number;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];

  @OneToMany(() => Task, (task) => task.organization)
  tasks: Task[];

  @OneToMany(() => AuditLog, (log) => log.organization)
  auditLogs: AuditLog[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

