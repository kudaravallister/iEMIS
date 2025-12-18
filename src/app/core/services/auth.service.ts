import { map, catchError,tap } from 'rxjs/operators';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { User, LoginCredentials, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isBrowser: boolean;

  constructor(
    private api: ApiService,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      this.loadUserFromStorage();
    }
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('currentUser');
    const token = localStorage.getItem('auth_token');

    if (userStr && token) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
      } catch {
        this.clearAuthData();
      }
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
  
    return this.api.get<any>('users').pipe(
       // ✅ RUNS BEFORE map()
    tap({
      next: (response) => {
        console.log('API response BEFORE map:', response);
      },
      error: (error) => {
        console.error('API error BEFORE map:', error);
      }
    }),
      map(response => {
        const user = response.users.find(
          (u: any) =>
            u.username === credentials.username &&
            u.password === credentials.password &&
            u.active === true
        );

        if (!user) {
          throw new Error('Invalid username or password');
        }

        const authResponse: AuthResponse = {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.name,
            lastName: '',
            role: user.role,
            department: '',
            isActive: user.active,
            lastLogin: new Date(),
            createdAt: new Date()
          },
          token: user.token,
          expiresIn: 3600
        };

        this.setAuthData(authResponse);
        return authResponse;
      }),
      catchError(err => {
        return throwError(() => err);
      })
    );
  }


  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  hasRole(role: string): boolean {
    return this.currentUserSubject.value?.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const role = this.currentUserSubject.value?.role;
    return role ? roles.includes(role) : false;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('auth_token');
  }

  private setAuthData(authResponse: AuthResponse): void {
    if (!this.isBrowser) return;

    localStorage.setItem('auth_token', authResponse.token);
    localStorage.setItem('currentUser', JSON.stringify(authResponse.user));
    this.currentUserSubject.next(authResponse.user);
  }

  private clearAuthData(): void {
    if (this.isBrowser) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('currentUser');
    }
    this.currentUserSubject.next(null);
  }
}
