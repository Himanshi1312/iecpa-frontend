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
import { credentialsInterceptor } from "./interceptors/credentials.interceptor";
import { loaderInterceptor } from "./interceptors/loader-interceptor";
import { ngrokInterceptor } from "./interceptors/ngrok-interceptor";
import { errorInterceptor } from "./interceptors/error.interceptor";
import { environment } from "../environments/environment";

const isNgrokWarningEnabled = Boolean(
  (environment as { NGROK_SKIP_BROWSER_WARNING?: boolean })
    ?.NGROK_SKIP_BROWSER_WARNING
);

const httpInterceptors = isNgrokWarningEnabled
  ? [errorInterceptor, loaderInterceptor, ngrokInterceptor, credentialsInterceptor]
  : [errorInterceptor, loaderInterceptor, credentialsInterceptor];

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
