import { DataSource } from 'typeorm';
import { User } from './src/app/entities/user.entity';
import { Organization } from './src/app/entities/organization.entity';
import { Task } from './src/app/entities/task.entity';
import { Permission } from './src/app/entities/permission.entity';
import { AuditLog } from './src/app/entities/audit-log.entity';

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'database.sqlite',
  synchronize: true, // Set to false in production
  logging: true,
  entities: [User, Organization, Task, Permission, AuditLog],
  migrations: [],
  subscribers: [],
});

