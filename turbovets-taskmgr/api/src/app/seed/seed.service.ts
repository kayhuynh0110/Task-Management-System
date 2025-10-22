import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { Task } from '../entities/task.entity';
import { Permission } from '../entities/permission.entity';
import {
  UserRole,
  TaskStatus,
  TaskCategory,
  PermissionAction,
  PermissionResource,
} from '@turbovets-taskmgr/data';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>
  ) {}

  async seed() {
    // Check if already seeded
    const existingOrgs = await this.organizationRepository.count();
    if (existingOrgs > 0) {
      console.log('Database already seeded');
      return;
    }

    console.log('Starting database seed...');

    // Create Organizations
    const parentOrg = this.organizationRepository.create({
      name: 'TurboVets HQ',
      parentOrganizationId: null,
      level: 1,
    });
    await this.organizationRepository.save(parentOrg);

    const childOrg = this.organizationRepository.create({
      name: 'TurboVets West Branch',
      parentOrganizationId: parentOrg.id,
      level: 2,
    });
    await this.organizationRepository.save(childOrg);

    // Create Users
    const ownerPassword = await bcrypt.hash('owner123', 10);
    const owner = this.userRepository.create({
      email: 'owner@turbovets.com',
      username: 'Owner User',
      password: ownerPassword,
      role: UserRole.OWNER,
      organizationId: parentOrg.id,
    });
    await this.userRepository.save(owner);

    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = this.userRepository.create({
      email: 'admin@turbovets.com',
      username: 'Admin User',
      password: adminPassword,
      role: UserRole.ADMIN,
      organizationId: parentOrg.id,
    });
    await this.userRepository.save(admin);

    const viewerPassword = await bcrypt.hash('viewer123', 10);
    const viewer = this.userRepository.create({
      email: 'viewer@turbovets.com',
      username: 'Viewer User',
      password: viewerPassword,
      role: UserRole.VIEWER,
      organizationId: childOrg.id,
    });
    await this.userRepository.save(viewer);

    // Create Permissions
    const permissions = [
      // OWNER permissions
      { role: UserRole.OWNER, resource: PermissionResource.TASK, action: PermissionAction.CREATE },
      { role: UserRole.OWNER, resource: PermissionResource.TASK, action: PermissionAction.READ },
      { role: UserRole.OWNER, resource: PermissionResource.TASK, action: PermissionAction.UPDATE },
      { role: UserRole.OWNER, resource: PermissionResource.TASK, action: PermissionAction.DELETE },
      { role: UserRole.OWNER, resource: PermissionResource.USER, action: PermissionAction.CREATE },
      { role: UserRole.OWNER, resource: PermissionResource.USER, action: PermissionAction.READ },
      { role: UserRole.OWNER, resource: PermissionResource.USER, action: PermissionAction.UPDATE },
      { role: UserRole.OWNER, resource: PermissionResource.USER, action: PermissionAction.DELETE },
      { role: UserRole.OWNER, resource: PermissionResource.AUDIT_LOG, action: PermissionAction.READ },
      
      // ADMIN permissions
      { role: UserRole.ADMIN, resource: PermissionResource.TASK, action: PermissionAction.CREATE },
      { role: UserRole.ADMIN, resource: PermissionResource.TASK, action: PermissionAction.READ },
      { role: UserRole.ADMIN, resource: PermissionResource.TASK, action: PermissionAction.UPDATE },
      { role: UserRole.ADMIN, resource: PermissionResource.TASK, action: PermissionAction.DELETE },
      { role: UserRole.ADMIN, resource: PermissionResource.AUDIT_LOG, action: PermissionAction.READ },
      
      // VIEWER permissions
      { role: UserRole.VIEWER, resource: PermissionResource.TASK, action: PermissionAction.CREATE },
      { role: UserRole.VIEWER, resource: PermissionResource.TASK, action: PermissionAction.READ },
      { role: UserRole.VIEWER, resource: PermissionResource.TASK, action: PermissionAction.UPDATE },
    ];

    for (const perm of permissions) {
      const permission = this.permissionRepository.create(perm);
      await this.permissionRepository.save(permission);
    }

    // Create Sample Tasks
    const sampleTasks = [
      {
        title: 'Review quarterly reports',
        description: 'Analyze Q4 financial reports and prepare summary',
        status: TaskStatus.TODO,
        category: TaskCategory.WORK,
        priority: 5,
        ownerId: owner.id,
        organizationId: parentOrg.id,
      },
      {
        title: 'Update client database',
        description: 'Import new client information from CRM system',
        status: TaskStatus.IN_PROGRESS,
        category: TaskCategory.WORK,
        priority: 3,
        ownerId: admin.id,
        organizationId: parentOrg.id,
      },
      {
        title: 'Complete training module',
        description: 'Finish the security awareness training course',
        status: TaskStatus.TODO,
        category: TaskCategory.PERSONAL,
        priority: 2,
        ownerId: viewer.id,
        organizationId: childOrg.id,
      },
      {
        title: 'Prepare presentation',
        description: 'Create slides for upcoming team meeting',
        status: TaskStatus.DONE,
        category: TaskCategory.WORK,
        priority: 4,
        ownerId: admin.id,
        organizationId: parentOrg.id,
        completedAt: new Date(),
      },
    ];

    for (const taskData of sampleTasks) {
      const task = this.taskRepository.create(taskData);
      await this.taskRepository.save(task);
    }

    console.log('Database seeded successfully!');
    console.log('Test users:');
    console.log('  Owner: owner@turbovets.com / owner123');
    console.log('  Admin: admin@turbovets.com / admin123');
    console.log('  Viewer: viewer@turbovets.com / viewer123');
  }
}

