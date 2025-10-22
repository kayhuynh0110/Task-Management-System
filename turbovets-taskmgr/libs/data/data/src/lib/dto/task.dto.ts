import { TaskStatus, TaskCategory } from '../interfaces/task.interface';

export interface CreateTaskDto {
  title: string;
  description: string;
  status?: TaskStatus;
  category: TaskCategory;
  priority?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  category?: TaskCategory;
  priority?: number;
}

export interface TaskResponseDto {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  category: TaskCategory;
  priority: number;
  ownerId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

