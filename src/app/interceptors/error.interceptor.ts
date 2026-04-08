import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth-services/auth';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(Auth);
  const router = inject(Router);
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      // 401 / 419 — Session expired or CSRF expired
      // Skip on the login request itself to avoid redirect loops.
      if (error.status === 401 || error.status === 419) {
        if (!req.url.includes('/api/login')) {
          authService.clearSessionState();
          router.navigate(['/login']);
        }
        // Re-throw so the component's error handler also runs (login can show its own message)
        return throwError(() => error);
      }

      // 403 — Re-throw as-is so login component can detect email_unverified.
      // Other components that don't handle 403 will just see nothing happen silently,
      // which is acceptable — the interceptor intentionally does NOT show a toastr here
      // to avoid double-toast when components call handleApiError().
      if (error.status === 403) {
        return throwError(() => error);
      }

      // 422 — Validation errors: re-throw; components handle field mapping themselves.
      if (error.status === 422) {
        return throwError(() => error);
      }

      // 500+ — Show a global server-error toast and log; re-throw so components can react.
      if (error.status >= 500) {
        console.error(`[${error.status}] Server error on ${req.url}:`, error);
        toastr.error(
          'A server error occurred. Our team has been notified. Please try again later.',
          'Server Error'
        );
        return throwError(() => error);
      }

      // Everything else — re-throw; components decide how to present the error.
      return throwError(() => error);
    })
  );
};
