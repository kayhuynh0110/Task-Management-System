import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TaskResponseDto, TaskStatus, TaskCategory } from '@turbovets-taskmgr/data';
import { AuthService } from '../services/auth.service';
import { ThemeService } from '../services/theme.service';
import * as TasksActions from '../state/tasks/tasks.actions';
import * as TasksSelectors from '../state/tasks/tasks.selectors';
import { TaskDialogComponent } from './task-dialog/task-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressBarModule,
    MatBadgeModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    MatTooltipModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  tasks$: Observable<TaskResponseDto[]>;
  loading$: Observable<boolean>;
  stats$: Observable<any>;
  currentUser: any;

  TaskStatus = TaskStatus;
  TaskCategory = TaskCategory;

  todoTasks: TaskResponseDto[] = [];
  inProgressTasks: TaskResponseDto[] = [];
  doneTasks: TaskResponseDto[] = [];

  filterCategory: TaskCategory | 'ALL' = 'ALL';
  searchTerm = '';
  showKeyboardShortcuts = false;

  constructor(
    private store: Store,
    private authService: AuthService,
    public themeService: ThemeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.tasks$ = this.store.select(TasksSelectors.selectAllTasks);
    this.loading$ = this.store.select(TasksSelectors.selectTasksLoading);
    this.stats$ = this.store.select(TasksSelectors.selectTasksStats);
    this.currentUser = this.authService.getCurrentUser();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Only handle shortcuts when not typing in input fields
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    // Ctrl/Cmd + K: Quick search
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.focusSearchInput();
    }
    
    // Ctrl/Cmd + Q: New task
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'q') {
      event.preventDefault();
      this.openTaskDialog();
    }
    
    // Ctrl/Cmd + R: Refresh tasks
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      this.refreshTasks();
    }
    
    // Ctrl/Cmd + /: Show keyboard shortcuts
    if ((event.ctrlKey || event.metaKey) && event.key === '/') {
      event.preventDefault();
      this.toggleKeyboardShortcuts();
    }

    // Escape: Close keyboard shortcuts modal
    if (event.key === 'Escape' && this.showKeyboardShortcuts) {
      this.showKeyboardShortcuts = false;
    }
  }

  private focusSearchInput(): void {
    const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
      this.snackBar.open('Search focused - start typing to filter tasks', 'Close', {
        duration: 2000,
      });
    }
  }

  private toggleKeyboardShortcuts(): void {
    this.showKeyboardShortcuts = !this.showKeyboardShortcuts;
    if (this.showKeyboardShortcuts) {
      this.snackBar.open('Keyboard shortcuts: Ctrl+Q (New Task), Ctrl+K (Search), Ctrl+R (Refresh)', 'Close', {
        duration: 4000,
      });
    }
  }

  ngOnInit(): void {
    this.store.dispatch(TasksActions.loadTasks());
    
    this.tasks$.subscribe((tasks) => {
      this.organizeTasks(tasks);
    });
  }

  organizeTasks(tasks: TaskResponseDto[]): void {
    let filteredTasks = tasks;

    // Filter by category
    if (this.filterCategory !== 'ALL') {
      filteredTasks = filteredTasks.filter(
        (task) => task.category === this.filterCategory
      );
    }

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filteredTasks = filteredTasks.filter(
        (task) =>
          task.title.toLowerCase().includes(term) ||
          task.description.toLowerCase().includes(term)
      );
    }

    this.todoTasks = filteredTasks.filter((t) => t.status === TaskStatus.TODO);
    this.inProgressTasks = filteredTasks.filter(
      (t) => t.status === TaskStatus.IN_PROGRESS
    );
    this.doneTasks = filteredTasks.filter((t) => t.status === TaskStatus.DONE);
  }

  onFilterChange(): void {
    this.tasks$.subscribe((tasks) => {
      this.organizeTasks(tasks);
    });
  }

  drop(event: CdkDragDrop<TaskResponseDto[]>, newStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update task status
      this.store.dispatch(
        TasksActions.updateTask({
          id: task.id,
          task: { status: newStatus },
        })
      );

      this.snackBar.open(`Task moved to ${newStatus}`, 'Close', {
        duration: 2000,
      });
    }
  }

  openTaskDialog(task?: TaskResponseDto): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '600px',
      data: task || null,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (task) {
          this.store.dispatch(
            TasksActions.updateTask({ id: task.id, task: result })
          );
        } else {
          this.store.dispatch(TasksActions.createTask({ task: result }));
        }
      }
    });
  }

  deleteTask(task: TaskResponseDto): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.store.dispatch(TasksActions.deleteTask({ id: task.id }));
      this.snackBar.open('Task deleted', 'Close', { duration: 2000 });
    }
  }

  getCategoryColor(category: TaskCategory): string {
    const colors = {
      [TaskCategory.WORK]: 'primary',
      [TaskCategory.PERSONAL]: 'accent',
      [TaskCategory.URGENT]: 'warn',
      [TaskCategory.OTHER]: '',
    };
    return colors[category] || '';
  }

  getPriorityColor(priority: number): string {
    if (priority >= 4) return '#f44336';
    if (priority >= 2) return '#ff9800';
    return '#4caf50';
  }

  refreshTasks(): void {
    this.store.dispatch(TasksActions.loadTasks());
    this.snackBar.open('Tasks refreshed', 'Close', {
      duration: 2000,
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}

