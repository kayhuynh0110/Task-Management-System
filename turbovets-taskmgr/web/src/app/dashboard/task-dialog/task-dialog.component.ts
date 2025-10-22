import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { TaskResponseDto, TaskStatus, TaskCategory } from '@turbovets-taskmgr/data';

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './task-dialog.component.html',
  styleUrls: ['./task-dialog.component.scss'],
})
export class TaskDialogComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode: boolean;

  TaskStatus = TaskStatus;
  TaskCategory = TaskCategory;

  categories = [
    { value: TaskCategory.WORK, label: 'Work' },
    { value: TaskCategory.PERSONAL, label: 'Personal' },
    { value: TaskCategory.URGENT, label: 'Urgent' },
    { value: TaskCategory.OTHER, label: 'Other' },
  ];

  statuses = [
    { value: TaskStatus.TODO, label: 'To Do' },
    { value: TaskStatus.IN_PROGRESS, label: 'In Progress' },
    { value: TaskStatus.DONE, label: 'Done' },
  ];

  priorities = [
    { value: 0, label: 'Low (0)' },
    { value: 1, label: 'Low (1)' },
    { value: 2, label: 'Medium (2)' },
    { value: 3, label: 'Medium (3)' },
    { value: 4, label: 'High (4)' },
    { value: 5, label: 'High (5)' },
  ];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskResponseDto | null
  ) {
    this.isEditMode = !!data;
    this.taskForm = this.fb.group({
      title: [data?.title || '', [Validators.required, Validators.maxLength(100)]],
      description: [data?.description || '', [Validators.required, Validators.maxLength(500)]],
      category: [data?.category || TaskCategory.OTHER, Validators.required],
      status: [data?.status || TaskStatus.TODO, Validators.required],
      priority: [data?.priority ?? 0, [Validators.required, Validators.min(0), Validators.max(5)]],
    });
  }

  ngOnInit(): void {}

  onSubmit(): void {
    if (this.taskForm.valid) {
      this.dialogRef.close(this.taskForm.value);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

