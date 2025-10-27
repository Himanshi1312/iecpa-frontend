import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authToken = "34|dpIczea8oBljJZxplfOBzOsXwwlc0d6Hpd5F6rD8d56df2ab";

  if (authToken) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    return next(authReq);
  }

  // If no token, proceed with original request
  return next(req);
};
