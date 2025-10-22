import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';

describe('AuthService', () => {
  let service: AuthService;
  let apiService: jasmine.SpyObj<ApiService>;
  let router: jasmine.SpyObj<Router>;

  const mockAuthResponse = {
    access_token: 'test-token',
    user: {
      id: 'user-1',
      email: 'test@example.com',
      username: 'Test User',
      role: 'ADMIN',
      organizationId: 'org-1',
    },
  };

  beforeEach(() => {
    const apiServiceSpy = jasmine.createSpyObj('ApiService', ['login']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
    apiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    // Clear localStorage before each test
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should store token and user data on successful login', (done) => {
      apiService.login.and.returnValue(of(mockAuthResponse));

      service.login({ email: 'test@example.com', password: 'password' }).subscribe({
        next: (response) => {
          expect(localStorage.getItem('access_token')).toBe('test-token');
          expect(localStorage.getItem('current_user')).toBeTruthy();
          done();
        },
      });
    });

    it('should update currentUser$ observable on successful login', (done) => {
      apiService.login.and.returnValue(of(mockAuthResponse));

      service.login({ email: 'test@example.com', password: 'password' }).subscribe({
        next: () => {
          service.currentUser$.subscribe((user) => {
            if (user) {
              expect(user.email).toBe('test@example.com');
              done();
            }
          });
        },
      });
    });
  });

  describe('logout', () => {
    it('should clear localStorage and navigate to login', () => {
      localStorage.setItem('access_token', 'test-token');
      localStorage.setItem('current_user', JSON.stringify(mockAuthResponse.user));

      service.logout();

      expect(localStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem('current_user')).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('access_token', 'test-token');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when token does not exist', () => {
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorage.setItem('access_token', 'test-token');
      expect(service.getToken()).toBe('test-token');
    });

    it('should return null when no token exists', () => {
      expect(service.getToken()).toBeNull();
    });
  });
});

