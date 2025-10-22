import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TasksState, selectAll, selectEntities } from './tasks.reducer';
import { TaskStatus, TaskCategory } from '@turbovets-taskmgr/data';

export const selectTasksState = createFeatureSelector<TasksState>('tasks');

export const selectAllTasks = createSelector(selectTasksState, selectAll);

export const selectTasksEntities = createSelector(
  selectTasksState,
  selectEntities
);

export const selectSelectedTaskId = createSelector(
  selectTasksState,
  (state) => state.selectedTaskId
);

export const selectSelectedTask = createSelector(
  selectTasksEntities,
  selectSelectedTaskId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectTasksLoading = createSelector(
  selectTasksState,
  (state) => state.loading
);

export const selectTasksError = createSelector(
  selectTasksState,
  (state) => state.error
);

export const selectTasksByStatus = (status: TaskStatus) =>
  createSelector(selectAllTasks, (tasks) =>
    tasks.filter((task) => task.status === status)
  );

export const selectTasksByCategory = (category: TaskCategory) =>
  createSelector(selectAllTasks, (tasks) =>
    tasks.filter((task) => task.category === category)
  );

export const selectTasksStats = createSelector(selectAllTasks, (tasks) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;
  const inProgress = tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length;
  const todo = tasks.filter((t) => t.status === TaskStatus.TODO).length;
  
  return {
    total,
    completed,
    inProgress,
    todo,
    completionRate: total > 0 ? (completed / total) * 100 : 0,
  };
});

