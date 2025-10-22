import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { ThemeService } from '../services/theme.service';
import { IAuditLog } from '@turbovets-taskmgr/data';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatToolbarModule,
    MatTooltipModule,
  ],
  templateUrl: './audit-log.component.html',
  styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit {
  auditLogs: IAuditLog[] = [];
  loading = false;
  error: string | null = null;
  currentUser: any;

  displayedColumns: string[] = [
    'timestamp',
    'action',
    'resource',
    'user',
    'details',
  ];

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    // Double-check role permissions
    if (!this.currentUser || (this.currentUser.role !== 'OWNER' && this.currentUser.role !== 'ADMIN')) {
      this.router.navigate(['/dashboard']);
      return;
    }
    
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.loading = true;
    this.error = null;

    this.apiService.getAuditLogs(100).subscribe({
      next: (logs) => {
        this.auditLogs = logs;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading audit logs:', error);
        this.error = 'Failed to load audit logs. You may not have permission.';
        this.loading = false;
      },
    });
  }

  getActionColor(action: string): string {
    const colors: Record<string, string> = {
      CREATE: 'primary',
      READ: 'accent',
      UPDATE: 'warn',
      DELETE: 'warn',
    };
    return colors[action] || '';
  }

  getActionIcon(action: string): string {
    const icons: Record<string, string> = {
      CREATE: 'add_circle',
      READ: 'visibility',
      UPDATE: 'edit',
      DELETE: 'delete',
    };
    return icons[action] || 'info';
  }

  formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString();
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  refresh(): void {
    this.loadAuditLogs();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}

