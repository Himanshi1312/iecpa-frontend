import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Auth } from '../services/auth-services/auth';

@Injectable({
   providedIn: 'root'
})
export class authenticateGuard implements CanActivate {

   constructor(private authService: Auth, private router: Router) {}

   canActivate(
      next: ActivatedRouteSnapshot,
      state: RouterStateSnapshot): boolean | UrlTree {
      let url: string = state.url;
      return this.checkLogin(url);
   }

   checkLogin(url: string): true | UrlTree {
    console.log("Url:", url);
  
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const val = sessionStorage.getItem('isUserLoggedIn');
  
      if (val === 'true') {
        // Already logged in — prevent access to /login
        if (url.toLowerCase().startsWith('/login')) {
          return this.router.parseUrl('/'); // or /dashboard
        }
        return true; // allow access to other pages
      } else {
        // Not logged in
        if (url.toLowerCase() === '/login') {
          return true; // allow access to login page
        }
        return this.router.parseUrl('/login'); // redirect others to login
      }
    }
  
    // Fallback: allow access to /login, block others
    if (url.toLowerCase() === '/login') {
      return true;
    }
    return this.router.parseUrl('/login');
  }
  
  
}