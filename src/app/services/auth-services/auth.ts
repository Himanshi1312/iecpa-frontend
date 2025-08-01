import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap, delay, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { HttpHeaders } from '@angular/common/http';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class Auth {

   private isUserLoggedInSubject = new BehaviorSubject<boolean>(false);  

   constructor(private http:HttpClient) {

     if (typeof window !== 'undefined' && window.sessionStorage) {
       const storedLoginState = sessionStorage.getItem('isUserLoggedIn') === 'true';
       this.isUserLoggedInSubject.next(storedLoginState);
     }
   }

   register(formData:any): Observable<boolean> {
    return this.http.post<any>("http://127.0.0.1:8000/api/store-member", formData ).pipe(
      map(response => {
        console.log("Response from register API: ", response);
        const isLoggedIn = !!response.token;
        localStorage.setItem('isUserLoggedIn', isLoggedIn ? 'true' : 'false');
        localStorage.setItem('accessToken', response.token);
        this.isUserLoggedInSubject.next(isLoggedIn);
        return isLoggedIn;
      }),
      tap(val => console.log("Is User Authentication successful: " + val)),
      delay(1000)
    );
  }

   login(userName: string, password: string): Observable<boolean> {
    return this.http.post<any>("http://127.0.0.1:8000/api/login", {
      email: userName,
      password: password,
      role: "healer"
    }).pipe(
      map(response => {
        const isLoggedIn = !!response.token;
        localStorage.setItem('isUserLoggedIn', isLoggedIn ? 'true' : 'false');
        localStorage.setItem('accessToken', response.token);
        this.isUserLoggedInSubject.next(isLoggedIn);
        return isLoggedIn;
      }),
      tap(val => console.log("Is User Authentication successful: " + val)),
      delay(1000)
    );
  }

  logout(): Observable<boolean> {
    const token = localStorage.getItem('accessToken'); 
    if (!token) return of(false); 
  
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  
    return this.http.get<void>(
      'http://127.0.0.1:8000/api/logout',
      { headers }
    ).pipe(
      tap(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('isUserLoggedIn');
        this.isUserLoggedInSubject.next(false);
      }),
      map(() => true),
      delay(1000),
      catchError(error => {
        console.error('Logout failed:', error);
        return of(false);
      })
    );
  }
  
  
  forgotPassword(email: string): Observable<boolean> {
    return this.http.post<any>('http://127.0.0.1:8000/api/forgot-password', { email }).pipe(
      tap(() => console.log('Forgot password request sent')),
      map(() => true),
      catchError(error => {
        console.error('Forgot password failed:', error);
        return of(false);
      })
    );
  }
  
  resetPassword(token: string, newPassword: string, email: string, confirmPassword: string): Observable<boolean> {
    return this.http.post<any>('http://127.0.0.1:8000/api/reset-password', {
      token,
      password: newPassword,
      password_confirmation: confirmPassword,
      email
    }).pipe(
      tap(() => console.log('Password reset request sent')),
      map(() => true),
      catchError(error => {
        console.error('Reset password failed:', error);
        return of(false);
      })
    );
  }

  //  login(userName: string, password: string): Observable<boolean> {
  //     const isLoggedIn = userName === 'admin' && password === 'admin';
      
  //     if (typeof window !== 'undefined' && window.sessionStorage) {
  //       sessionStorage.setItem('isUserLoggedIn', isLoggedIn ? 'true' : 'false');
  //     }
  //     // Update the BehaviorSubject with new login state
  //     this.isUserLoggedInSubject.next(isLoggedIn); 
  //     return of(isLoggedIn).pipe(
  //       delay(1000),
  //       tap(val => console.log("Is User Authentication successful: " + val))
  //     );
  //  }

  //  logout(): void {
  //     if (typeof window !== 'undefined' && window.sessionStorage) {
  //       sessionStorage.removeItem('isUserLoggedIn');
  //     }
  //     // Update the BehaviorSubject to false when logged out
  //     this.isUserLoggedInSubject.next(false);  
  //  }

   // Expose the login status as an observable
   get isUserLoggedIn$(): Observable<boolean> {
     return this.isUserLoggedInSubject.asObservable();
   }
}