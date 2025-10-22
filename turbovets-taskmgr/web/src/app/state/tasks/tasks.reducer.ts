import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { TaskResponseDto } from '@turbovets-taskmgr/data';
import * as TasksActions from './tasks.actions';

export interface TasksState extends EntityState<TaskResponseDto> {
  selectedTaskId: string | null;
  loading: boolean;
  error: any;
}

export const adapter: EntityAdapter<TaskResponseDto> =
  createEntityAdapter<TaskResponseDto>();

export const initialState: TasksState = adapter.getInitialState({
  selectedTaskId: null,
  loading: false,
  error: null,
});

export const tasksReducer = createReducer(
  initialState,
  // Load Tasks
  on(TasksActions.loadTasks, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TasksActions.loadTasksSuccess, (state, { tasks }) =>
    adapter.setAll(tasks, { ...state, loading: false })
  ),
  on(TasksActions.loadTasksFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Create Task
  on(TasksActions.createTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TasksActions.createTaskSuccess, (state, { task }) =>
    adapter.addOne(task, { ...state, loading: false })
  ),
  on(TasksActions.createTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Update Task
  on(TasksActions.updateTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TasksActions.updateTaskSuccess, (state, { task }) =>
    adapter.updateOne({ id: task.id, changes: task }, { ...state, loading: false })
  ),
  on(TasksActions.updateTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Delete Task
  on(TasksActions.deleteTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TasksActions.deleteTaskSuccess, (state, { id }) =>
    adapter.removeOne(id, { ...state, loading: false })
  ),
  on(TasksActions.deleteTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Select Task
  on(TasksActions.selectTask, (state, { id }) => ({
    ...state,
    selectedTaskId: id,
  }))
);

export const {
  selectIds,
  selectEntities,
  selectAll,
  selectTotal,
} = adapter.getSelectors();

