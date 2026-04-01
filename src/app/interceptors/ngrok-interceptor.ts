import { HttpInterceptorFn } from "@angular/common/http";
import { environment } from "../../environments/environment.development";

export const ngrokInterceptor: HttpInterceptorFn = (req, next) => {
  const isNgrokWarningEnabled = Boolean(
    (environment as { NGROK_SKIP_BROWSER_WARNING?: boolean })
      ?.NGROK_SKIP_BROWSER_WARNING
  );

  if (!isNgrokWarningEnabled) {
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
