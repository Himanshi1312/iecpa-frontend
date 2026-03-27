import {
  HttpInterceptorFn,
  HttpContextToken,
} from "@angular/common/http";
import { finalize } from "rxjs/operators";
import { inject } from "@angular/core";
import { GlobalLoaderService } from "../shared/services/global-loader.service";

export const SKIP_GLOBAL_LOADER = new HttpContextToken<boolean>(() => false);

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_GLOBAL_LOADER)) {
    return next(req);
  }

  const loaderService = inject(GlobalLoaderService);
  loaderService.show();

  return next(req).pipe(
    finalize(() => {
      loaderService.hide();
    })
  );
};
