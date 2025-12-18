import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  // ✅ IGNORE ASSETS COMPLETELY
  if (req.url.includes('/assets/')) {
    return next(req);
  }
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An error occurred';

      if (error.error instanceof ErrorEvent) {
        errorMessage = error.error.message;
      } else {
        errorMessage = error.error?.message || error.statusText;

        switch (error.status) {
          case 401:
            localStorage.removeItem('auth_token');
            localStorage.removeItem('currentUser');
            router.navigate(['/login']);
            break;
          case 403:
            router.navigate(['/unauthorized']);
            break;
          case 404:
            errorMessage = 'Resource not found';
            break;
          case 500:
            errorMessage = 'Internal server error';
            break;
        }
      }

      console.error('HTTP Error:', errorMessage);
      return throwError(() => errorMessage);
    })
  );
};