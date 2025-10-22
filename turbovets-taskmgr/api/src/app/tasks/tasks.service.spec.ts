import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { AuditService } from '../audit/audit.service';
import { UserRole, TaskStatus, TaskCategory } from '@turbovets-taskmgr/data';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepository: Repository<Task>;
  let userRepository: Repository<User>;
  let organizationRepository: Repository<Organization>;
  let auditService: AuditService;

  const mockOwner = {
    id: 'user-1',
    email: 'owner@test.com',
    username: 'Owner',
    role: UserRole.OWNER,
    organizationId: 'org-1',
  };

  const mockViewer = {
    id: 'user-2',
    email: 'viewer@test.com',
    username: 'Viewer',
    role: UserRole.VIEWER,
    organizationId: 'org-2',
  };

  const mockTask = {
    id: 'task-1',
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    category: TaskCategory.WORK,
    priority: 3,
    ownerId: 'user-1',
    organizationId: 'org-1',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Organization),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: AuditService,
          useValue: {
            log: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    taskRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    organizationRepository = module.get<Repository<Organization>>(
      getRepositoryToken(Organization)
    );
    auditService = module.get<AuditService>(AuditService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task successfully', async () => {
      jest.spyOn(taskRepository, 'create').mockReturnValue(mockTask as Task);
      jest.spyOn(taskRepository, 'save').mockResolvedValue(mockTask as Task);
      jest.spyOn(auditService, 'log').mockResolvedValue(undefined as any);

      const result = await service.create(
        {
          title: 'Test Task',
          description: 'Test Description',
          category: TaskCategory.WORK,
        },
        mockOwner
      );

      expect(result).toEqual(mockTask);
      expect(auditService.log).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a task if user has access', async () => {
      const mockOrg = {
        id: 'org-1',
        name: 'Test Org',
        level: 1,
      };

      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as Task);
      jest
        .spyOn(organizationRepository, 'findOne')
        .mockResolvedValue(mockOrg as Organization);
      jest.spyOn(auditService, 'log').mockResolvedValue(undefined as any);

      const result = await service.findOne('task-1', mockOwner);

      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('invalid-id', mockOwner)).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('update', () => {
    it('should update a task successfully', async () => {
      const updatedTask = { ...mockTask, title: 'Updated Title' };
      const mockOrg = { id: 'org-1', name: 'Test Org', level: 1 };

      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as Task);
      jest
        .spyOn(organizationRepository, 'findOne')
        .mockResolvedValue(mockOrg as Organization);
      jest.spyOn(taskRepository, 'save').mockResolvedValue(updatedTask as Task);
      jest.spyOn(auditService, 'log').mockResolvedValue(undefined as any);

      const result = await service.update(
        'task-1',
        { title: 'Updated Title' },
        mockOwner
      );

      expect(result.title).toBe('Updated Title');
    });

    it('should throw NotFoundException if task does not exist', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.update('invalid-id', { title: 'Updated' }, mockOwner)
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a task successfully', async () => {
      const mockOrg = { id: 'org-1', name: 'Test Org', level: 1 };

      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as Task);
      jest
        .spyOn(organizationRepository, 'findOne')
        .mockResolvedValue(mockOrg as Organization);
      jest.spyOn(taskRepository, 'remove').mockResolvedValue(undefined as any);
      jest.spyOn(auditService, 'log').mockResolvedValue(undefined as any);

      await service.remove('task-1', mockOwner);

      expect(taskRepository.remove).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        mockOwner.id,
        'DELETE',
        'TASK',
        'task-1',
        mockOwner.organizationId,
        { title: mockTask.title }
      );
    });
  });

  describe('RBAC - Access Control', () => {
    it('should allow VIEWER to access only their own tasks', async () => {
      const viewerTask = { ...mockTask, ownerId: 'user-2' };
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockViewer,
        organization: { id: 'org-2', level: 2 },
      } as User);
      jest.spyOn(taskRepository, 'find').mockResolvedValue([viewerTask] as Task[]);

      const result = await service.findAll(mockViewer);

      expect(result).toHaveLength(1);
      expect(result[0].ownerId).toBe(mockViewer.id);
    });
  });
});

