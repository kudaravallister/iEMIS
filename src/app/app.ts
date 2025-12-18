// app.ts (updated)
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

// App Component
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html'
})
export class App {
  title() {
    return 'i-emis';
  }
}

// Error Interceptor
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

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