import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import {
  CreateTaskDto,
  UpdateTaskDto,
  UserRole,
  TaskStatus,
} from '@turbovets-taskmgr/data';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private auditService: AuditService
  ) {}

  async create(createTaskDto: CreateTaskDto, user: any): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      ownerId: user.id,
      organizationId: user.organizationId,
      status: createTaskDto.status || TaskStatus.TODO,
      priority: createTaskDto.priority || 0,
    });

    const savedTask = await this.taskRepository.save(task);

    await this.auditService.log(
      user.id,
      'CREATE',
      'TASK',
      savedTask.id,
      user.organizationId,
      { title: savedTask.title }
    );

    return savedTask;
  }

  async findAll(user: any): Promise<Task[]> {
    const userWithOrg = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['organization', 'organization.parentOrganization'],
    });

    if (!userWithOrg) {
      throw new NotFoundException('User not found');
    }

    let accessibleOrgIds: string[] = [user.organizationId];

    // OWNER and ADMIN can see tasks from child organizations
    if (user.role === UserRole.OWNER || user.role === UserRole.ADMIN) {
      if (userWithOrg.organization.level === 1) {
        // Level 1 org can see child orgs
        const childOrgs = await this.organizationRepository.find({
          where: { parentOrganizationId: user.organizationId },
        });
        accessibleOrgIds = [
          user.organizationId,
          ...childOrgs.map((org) => org.id),
        ];
      }
    }

    // VIEWER can only see their own tasks
    if (user.role === UserRole.VIEWER) {
      return this.taskRepository.find({
        where: { ownerId: user.id },
        relations: ['owner', 'organization'],
        order: { priority: 'DESC', createdAt: 'DESC' },
      });
    }

    return this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.owner', 'owner')
      .leftJoinAndSelect('task.organization', 'organization')
      .where('task.organizationId IN (:...orgIds)', { orgIds: accessibleOrgIds })
      .orderBy('task.priority', 'DESC')
      .addOrderBy('task.createdAt', 'DESC')
      .getMany();
  }

  async findOne(id: string, user: any): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['owner', 'organization'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.checkAccess(task, user);

    await this.auditService.log(
      user.id,
      'READ',
      'TASK',
      task.id,
      user.organizationId
    );

    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: any
  ): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['owner', 'organization'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.checkAccess(task, user, true);

    Object.assign(task, updateTaskDto);

    if (updateTaskDto.status === TaskStatus.DONE && !task.completedAt) {
      task.completedAt = new Date();
    }

    const updatedTask = await this.taskRepository.save(task);

    await this.auditService.log(
      user.id,
      'UPDATE',
      'TASK',
      task.id,
      user.organizationId,
      { changes: updateTaskDto }
    );

    return updatedTask;
  }

  async remove(id: string, user: any): Promise<void> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['owner', 'organization'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.checkAccess(task, user, true);

    await this.taskRepository.remove(task);

    await this.auditService.log(
      user.id,
      'DELETE',
      'TASK',
      id,
      user.organizationId,
      { title: task.title }
    );
  }

  private async checkAccess(
    task: Task,
    user: any,
    requireWrite = false
  ): Promise<void> {
    // OWNER can access everything in their org hierarchy
    if (user.role === UserRole.OWNER) {
      const userOrg = await this.organizationRepository.findOne({
        where: { id: user.organizationId },
        relations: ['parentOrganization'],
      });

      const taskOrg = await this.organizationRepository.findOne({
        where: { id: task.organizationId },
        relations: ['parentOrganization'],
      });

      if (!userOrg || !taskOrg) {
        throw new ForbiddenException('Access denied');
      }

      // Check if user's org is parent of task's org or same org
      if (
        task.organizationId === user.organizationId ||
        taskOrg.parentOrganizationId === user.organizationId
      ) {
        return;
      }

      throw new ForbiddenException('Access denied');
    }

    // ADMIN can access tasks in their org and child orgs
    if (user.role === UserRole.ADMIN) {
      const userOrg = await this.organizationRepository.findOne({
        where: { id: user.organizationId },
      });

      const taskOrg = await this.organizationRepository.findOne({
        where: { id: task.organizationId },
        relations: ['parentOrganization'],
      });

      if (!userOrg || !taskOrg) {
        throw new ForbiddenException('Access denied');
      }

      if (
        task.organizationId === user.organizationId ||
        taskOrg.parentOrganizationId === user.organizationId
      ) {
        return;
      }

      throw new ForbiddenException('Access denied');
    }

    // VIEWER can only access their own tasks
    if (user.role === UserRole.VIEWER) {
      if (task.ownerId !== user.id) {
        throw new ForbiddenException('Access denied');
      }

      if (requireWrite) {
        // Viewers can only update their own tasks
        return;
      }

      return;
    }

    throw new ForbiddenException('Access denied');
  }
}

