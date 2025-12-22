import { map, catchError, tap, switchMap } from 'rxjs/operators';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError, of, forkJoin } from 'rxjs';
import { ApiService } from './api.service';
import { User, LoginCredentials, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isBrowser: boolean;
  
  // Store temporary user data for OTP flow
  private tempUserData: { userId: string; username: string; otp: string; otpExpiry: Date; } | null = null;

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

  // ========== EXISTING LOGIN METHOD (KEEP FOR BACKWARD COMPATIBILITY) ==========
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.api.get<any>('users').pipe(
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

  // ========== NEW TWO-STEP OTP METHODS (USING ONLY GET METHOD) ==========

  /**
   * Step 1: Validate user credentials and generate OTP
   */
  validateUserAndGenerateOTP(credentials: LoginCredentials): Observable<{ 
    userId: string; 
    username: string; 
    otp: string;
    message: string;
  }> {
    return this.api.get<any>('users').pipe(
      map(response => {
        // Find user with matching credentials
        const user = response.users.find(
          (u: any) =>
            u.username === credentials.username &&
            u.password === credentials.password &&
            u.active === true
        );

        if (!user) {
          throw new Error('Invalid username or password');
        }

        // Generate OTP
        const otp = this.generateOTP();
        const otpExpiry = new Date(Date.now() + 5 * 60000); // 5 minutes expiry

        // Store temp user data in memory
        this.tempUserData = {
          userId: user.id.toString(),
          username: user.username,
          otp,
          otpExpiry
        };

        // Also store in localStorage for persistence across page refreshes
        if (this.isBrowser) {
          this.storeOTPInLocalStorage(user.id.toString(), otp, otpExpiry);
        }

        // In a real app, you would send OTP via SMS/email here
        console.log(`Generated OTP for user ${user.username}: ${otp} (Expires: ${otpExpiry})`);
        console.log('OTP stored in localStorage:', localStorage.getItem(`otp_${user.id}`));
        
        return {
          userId: user.id.toString(),
          username: user.username,
          otp: otp, // Only for demo/testing - remove in production
          message: 'OTP generated successfully'
        };
      }),
      catchError(err => {
        return throwError(() => err);
      })
    );
  }

  /**
   * Step 2: Verify OTP and complete login
   */
  verifyOTP(userId: string, otp: string): Observable<AuthResponse> {
    return this.api.get<any>('users').pipe(
      map(response => {
        // Find the user
        const user = response.users.find((u: any) => u.id.toString() === userId);
        
        if (!user) {
          throw new Error('User not found');
        }

        // Get OTP data from localStorage or memory
        const otpData = this.getOTPFromStorage(userId);
        
        if (!otpData) {
          throw new Error('OTP not generated or expired. Please request a new OTP.');
        }

        // Check OTP expiry
        const otpExpiry = new Date(otpData.otpExpiry);
        const now = new Date();
        
        if (otpExpiry < now) {
          this.clearOTPFromStorage(userId);
          throw new Error('OTP has expired. Please request a new OTP.');
        }

        // Verify OTP
        if (otpData.otp !== otp) {
          throw new Error('Invalid OTP. Please try again.');
        }

        // OTP is valid - clear OTP data
        this.clearOTPFromStorage(userId);

        // Create auth response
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

  /**
   * Resend OTP
   */
  resendOTP(username: string): Observable<{ otp: string; message: string }> {
    return this.api.get<any>('users').pipe(
      map(response => {
        const user = response.users.find((u: any) => u.username === username && u.active === true);
        
        if (!user) {
          throw new Error('User not found');
        }

        // Generate new OTP
        const otp = this.generateOTP();
        const otpExpiry = new Date(Date.now() + 5 * 60000);

        // Update OTP data
        this.tempUserData = {
          userId: user.id.toString(),
          username: user.username,
          otp,
          otpExpiry
        };

        // Update in localStorage
        if (this.isBrowser) {
          this.storeOTPInLocalStorage(user.id.toString(), otp, otpExpiry);
        }

        console.log(`Resent OTP for user ${user.username}: ${otp} (Expires: ${otpExpiry})`);

        return {
          otp: otp, // Only for demo/testing
          message: 'OTP resent successfully'
        };
      }),
      catchError(err => {
        return throwError(() => err);
      })
    );
  }

  /**
   * Check if user has a pending OTP
   */
  hasPendingOTP(username: string): Observable<boolean> {
    return this.api.get<any>('users').pipe(
      map(response => {
        const user = response.users.find((u: any) => u.username === username);
        
        if (!user) {
          return false;
        }

        const userId = user.id.toString();
        
        // Check if OTP exists in localStorage
        if (this.isBrowser) {
          const otpData = localStorage.getItem(`otp_${userId}`);
          if (otpData) {
            try {
              const { otpExpiry } = JSON.parse(otpData);
              return new Date(otpExpiry) > new Date();
            } catch {
              return false;
            }
          }
        }
        
        // Check in memory
        if (this.tempUserData && this.tempUserData.userId === userId) {
          return this.tempUserData.otpExpiry > new Date();
        }
        
        return false;
      }),
      catchError(() => {
        return of(false);
      })
    );
  }

  /**
   * Generate 6-digit OTP
   */
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Store OTP in localStorage
   */
  private storeOTPInLocalStorage(userId: string, otp: string, otpExpiry: Date): void {
    if (!this.isBrowser) return;
    
    const otpData = {
      otp,
      otpExpiry: otpExpiry.toISOString(),
      generatedAt: new Date().toISOString()
    };
    
    localStorage.setItem(`otp_${userId}`, JSON.stringify(otpData));
    localStorage.setItem('otp_user_id', userId);
    console.log('OTP stored in localStorage:', localStorage.getItem(`otp_${userId}`));
  }

  /**
   * Get OTP from localStorage or memory
   */
  private getOTPFromStorage(userId: string): { otp: string; otpExpiry: Date } | null {
    // First check in memory
    if (this.tempUserData && this.tempUserData.userId === userId) {
      return {
        otp: this.tempUserData.otp,
        otpExpiry: this.tempUserData.otpExpiry
      };
    }
    
    // Then check localStorage
    if (this.isBrowser) {
      const otpDataStr = localStorage.getItem(`otp_${userId}`);
      if (otpDataStr) {
        try {
          const otpData = JSON.parse(otpDataStr);
          return {
            otp: otpData.otp,
            otpExpiry: new Date(otpData.otpExpiry)
          };
        } catch {
          return null;
        }
      }
    }
    
    return null;
  }

  /**
   * Clear OTP from storage
   */
  private clearOTPFromStorage(userId: string): void {
    // Clear from memory
    if (this.tempUserData && this.tempUserData.userId === userId) {
      this.tempUserData = null;
    }
    
    // Clear from localStorage
    if (this.isBrowser) {
      localStorage.removeItem(`otp_${userId}`);
      localStorage.removeItem('otp_user_id');
    }
  }

  /**
   * Clear all temporary OTP data
   */
  clearAllOTPData(): void {
    this.tempUserData = null;
    if (this.isBrowser) {
      // Remove all OTP-related items
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('otp_')) {
          localStorage.removeItem(key);
        }
      });
    }
  }

  /**
   * Get OTP expiry time for display
   */
  getOTPExpiryTime(): Date | null {
    if (!this.isBrowser) return null;
    
    if (this.tempUserData) {
      return this.tempUserData.otpExpiry;
    }
    
    const userId = localStorage.getItem('otp_user_id');
    if (userId) {
      const otpDataStr = localStorage.getItem(`otp_${userId}`);
      if (otpDataStr) {
        try {
          const otpData = JSON.parse(otpDataStr);
          return new Date(otpData.otpExpiry);
        } catch {
          return null;
        }
      }
    }
    
    return null;
  }

  // ========== EXISTING METHODS (UNCHANGED) ==========
  logout(): void {
    this.clearAuthData();
    this.clearAllOTPData();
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