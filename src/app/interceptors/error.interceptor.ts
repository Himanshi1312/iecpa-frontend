import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth-services/auth';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(Auth);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401: Unauthorized (Session Expired or Not Logged In)
      // 419: CSRF Token Expired (Specific to Laravel)
      if (error.status === 401 || error.status === 419) {
        
        // Only redirect if the request was NOT the login attempt itself to avoid loops
        if (!req.url.includes('/api/login')) {
           authService.clearSessionState();
           router.navigate(['/login']);
        }
      }
      
      return throwError(() => error);
    })
  );
};
