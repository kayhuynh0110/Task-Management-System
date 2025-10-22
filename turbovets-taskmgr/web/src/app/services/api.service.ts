import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LoginDto,
  AuthResponseDto,
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  IAuditLog,
} from '@turbovets-taskmgr/data';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    });
  }

  // Auth endpoints
  login(credentials: LoginDto): Observable<AuthResponseDto> {
    console.log('API Service - Making login request to:', `${this.baseUrl}/auth/login`);
    console.log('API Service - Request body:', credentials);
    
    return this.http.post<AuthResponseDto>(
      `${this.baseUrl}/auth/login`,
      credentials
    );
  }

  // Task endpoints
  getTasks(): Observable<TaskResponseDto[]> {
    return this.http.get<TaskResponseDto[]>(`${this.baseUrl}/tasks`, {
      headers: this.getHeaders(),
    });
  }

  getTask(id: string): Observable<TaskResponseDto> {
    return this.http.get<TaskResponseDto>(`${this.baseUrl}/tasks/${id}`, {
      headers: this.getHeaders(),
    });
  }

  createTask(task: CreateTaskDto): Observable<TaskResponseDto> {
    return this.http.post<TaskResponseDto>(`${this.baseUrl}/tasks`, task, {
      headers: this.getHeaders(),
    });
  }

  updateTask(id: string, task: UpdateTaskDto): Observable<TaskResponseDto> {
    return this.http.patch<TaskResponseDto>(
      `${this.baseUrl}/tasks/${id}`,
      task,
      {
        headers: this.getHeaders(),
      }
    );
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/tasks/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // Audit log endpoints
  getAuditLogs(limit?: number): Observable<IAuditLog[]> {
    const url = limit
      ? `${this.baseUrl}/audit-log?limit=${limit}`
      : `${this.baseUrl}/audit-log`;
    return this.http.get<IAuditLog[]>(url, {
      headers: this.getHeaders(),
    });
  }
}

