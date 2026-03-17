import { HttpInterceptorFn } from "@angular/common/http";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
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

  return next(req);
};
