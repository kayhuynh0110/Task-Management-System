import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.router.navigate(['/login']);
      return false;
    }

    // Only allow OWNER and ADMIN roles
    if (currentUser.role === 'OWNER' || currentUser.role === 'ADMIN') {
      return true;
    }

    // Redirect VIEWER and other roles to dashboard
    this.router.navigate(['/dashboard']);
    return false;
  }
}
