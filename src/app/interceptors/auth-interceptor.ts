import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { Auth } from "../services/auth-services/auth";
import { catchError, throwError } from "rxjs";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(Auth);
  const router = inject(Router);
  let authToken = "";

  try {
    if (typeof window !== "undefined" && window.localStorage) {
      authToken = localStorage.getItem("accessToken") ?? "";
    }
  } catch (e) {
    authToken = "";
  }

  if (authToken) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
      },
    });
  }

  const isAuthEndpoint =
    req.url.includes("/api/login") ||
    req.url.includes("/api/forgot-password") ||
    req.url.includes("/api/reset-password");

  return next(req).pipe(
    catchError((error: unknown) => {
      const httpError = error as HttpErrorResponse;

      if (
        !isAuthEndpoint &&
        httpError?.status &&
        [401, 403].includes(httpError.status)
      ) {
        authService.clearSessionState();

        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "flash_error",
            "Your session has expired. Please log in again."
          );
        }

        router.navigate(["/login"]);
        return throwError(() => error);
      }

      return throwError(() => error);
    })
  );
};
