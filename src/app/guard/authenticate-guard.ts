import { Injectable } from "@angular/core";
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
} from "@angular/router";

@Injectable({
  providedIn: "root",
})
export class authenticateGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(
    _next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    const url: string = state.url.toLowerCase();
    return this.checkLogin(url);
  }

  checkLogin(url: string): true | UrlTree {
    const isLoggedIn = localStorage.getItem("isUserLoggedIn") === "true";
    const authToken = localStorage.getItem("accessToken");
    const hasValidSession = isLoggedIn && !!authToken;

    const isAuthPage =
      url === "/login" ||
      url === "/register-assistant" ||
      url === "/register-practitioner" ||
      url === "/register-manufacturer" ||
      url === "/forgot-password" ||
      url.startsWith("/reset-password");

    if (hasValidSession) {
      // If already logged in, prevent access to login or register or forgot/reset password
      if (isAuthPage) {
        return this.router.parseUrl("/");
      }
      return true;
    } else {
      localStorage.removeItem("isUserLoggedIn");
      // If not logged in, allow access to login, register, forgot/reset password
      if (isAuthPage) {
        return true;
      }
      return this.router.parseUrl("/login");
    }
  }
}
