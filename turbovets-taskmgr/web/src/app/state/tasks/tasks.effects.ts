import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import * as TasksActions from './tasks.actions';

@Injectable({
  providedIn: 'root'
})
export class TasksEffects {
  private actions$ = inject(Actions);
  private apiService = inject(ApiService);

  loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.loadTasks),
      switchMap(() =>
        this.apiService.getTasks().pipe(
          map((tasks) => TasksActions.loadTasksSuccess({ tasks })),
          catchError((error) => of(TasksActions.loadTasksFailure({ error })))
        )
      )
    )
  );

  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.createTask),
      switchMap(({ task }) =>
        this.apiService.createTask(task).pipe(
          map((createdTask) =>
            TasksActions.createTaskSuccess({ task: createdTask })
          ),
          catchError((error) => of(TasksActions.createTaskFailure({ error })))
        )
      )
    )
  );

  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.updateTask),
      switchMap(({ id, task }) =>
        this.apiService.updateTask(id, task).pipe(
          map((updatedTask) =>
            TasksActions.updateTaskSuccess({ task: updatedTask })
          ),
          catchError((error) => of(TasksActions.updateTaskFailure({ error })))
        )
      )
    )
  );

  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.deleteTask),
      switchMap(({ id }) =>
        this.apiService.deleteTask(id).pipe(
          map(() => TasksActions.deleteTaskSuccess({ id })),
          catchError((error) => of(TasksActions.deleteTaskFailure({ error })))
        )
      )
    )
  );
}

