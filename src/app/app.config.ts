import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import {
  provideHttpClient,
  withInterceptors,
  withFetch,
} from "@angular/common/http";
import { routes } from "./app.routes";
import { provideToastr } from "ngx-toastr";
import { provideAnimations } from "@angular/platform-browser/animations";
import { authInterceptor } from "./interceptors/auth-interceptor";
import { loaderInterceptor } from "./interceptors/loader-interceptor";
import { ngrokInterceptor } from "./interceptors/ngrok-interceptor";
import { environment } from "../environments/environment.development";

const isNgrokWarningEnabled = Boolean(
  (environment as { NGROK_SKIP_BROWSER_WARNING?: boolean })
    ?.NGROK_SKIP_BROWSER_WARNING
);

const httpInterceptors = isNgrokWarningEnabled
  ? [loaderInterceptor, ngrokInterceptor, authInterceptor]
  : [loaderInterceptor, authInterceptor];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors(httpInterceptors)),
    provideToastr(),
    provideAnimations(),
  ],
};
