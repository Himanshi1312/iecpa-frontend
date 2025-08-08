import { Injectable } from "@angular/core";
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
} from "@angular/router";
import { Auth } from "../services/auth-services/auth";

@Injectable({
  providedIn: "root",
})
export class authenticateGuard implements CanActivate {
  constructor(private authService: Auth, private router: Router) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    const url: string = state.url.toLowerCase();
    return this.checkLogin(url);
  }

  checkLogin(url: string): true | UrlTree {
    console.log("Url:", url);

    const isLoggedIn = localStorage.getItem("isUserLoggedIn") === "true";

    const isAuthPage =
      url === "/login" ||
      url === "/register-assistant" ||
      url === "/register-practitioner" ||
      url === "/register-manufacturer" ||
      url === "/forgot-password" ||
      url.startsWith("/reset-password");

    if (isLoggedIn) {
      // If already logged in, prevent access to login or register or forgot/reset password
      if (isAuthPage) {
        return this.router.parseUrl("/");
      }
      return true;
    } else {
      // If not logged in, allow access to login, register, forgot/reset password
      if (isAuthPage) {
        return true;
      }
      return this.router.parseUrl("/login");
    }
  }
}
