import { HttpInterceptorFn } from "@angular/common/http";
import { environment } from "../../environments/environment.development";

export const ngrokInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.NGROK_SKIP_BROWSER_WARNING) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        "ngrok-skip-browser-warning": "true",
      },
    })
  );
};
