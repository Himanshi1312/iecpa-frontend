import { Injectable } from "@angular/core";
import { Observable, of, BehaviorSubject } from "rxjs";
import { tap, delay, map } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";
import { HttpHeaders } from "@angular/common/http";
import { catchError } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";

@Injectable({
  providedIn: "root",
})
export class Auth {
  private isUserLoggedInSubject = new BehaviorSubject<boolean>(false);
  baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(private http: HttpClient) {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const storedLoginState =
        sessionStorage.getItem("isUserLoggedIn") === "true";
      this.isUserLoggedInSubject.next(storedLoginState);
    }
  }

  clearSessionState(): void {
    if (typeof window === "undefined") {
      this.isUserLoggedInSubject.next(false);
      return;
    }

    localStorage.removeItem("accessToken");
    localStorage.removeItem("isUserLoggedIn");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    this.isUserLoggedInSubject.next(false);
  }

  register(formData: any): Observable<any> {
    return this.http
      .post<any>(`${this.baseUrl}/api/store-member`, formData)
      .pipe(
        map((response) => {
          console.log("REGISTER RESPONSE:", response);

          const token = response?.token ?? "";
          const userId = response?.response?.id ?? null;

          if (token) {
            localStorage.setItem("accessToken", token);
            localStorage.setItem("isUserLoggedIn", "true");
          }

          if (userId) {
            localStorage.setItem("userId", String(userId));
          } else {
            console.error("No userId found in response!");
          }
          this.isUserLoggedInSubject.next(!!token);
          return response;
        }),
        catchError((error) => {
          console.error("Register API failed:", error);
          return of({ success: false, error });
        })
      );
  }



  login(userName: string, password: string): Observable<boolean> {
    return this.http
      .post<any>(`${this.baseUrl}/api/login`, {
        email: userName,
        password: password,
      })
      .pipe(
        map((response) => {
          // const isLoggedIn = !!response;
          const isLoggedIn = response;
          console.log("LOGIN RESPONSE111111111:", response);
          localStorage.setItem("isUserLoggedIn", isLoggedIn ? "true" : "false");
          localStorage.setItem("accessToken", response.token);
          localStorage.setItem("userId", response.id);
          localStorage.setItem("userRole", response.user_type);
          this.isUserLoggedInSubject.next(isLoggedIn);
          return isLoggedIn;
        }),
        tap((val) => console.log("Is User Authentication successful: " + val)),
        delay(1000)
      );
  }

  logout(): Observable<boolean> {
    const token = localStorage.getItem("accessToken");
    if (!token) return of(false);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get<void>(`${this.baseUrl}/api/logout`, { headers }).pipe(
      tap(() => {
        this.clearSessionState();
      }),
      map(() => true),
      delay(1000),
      catchError((error) => {
        console.error("Logout failed:", error);
        return of(false);
      })
    );
  }

  forgotPassword(email: string): Observable<boolean> {
    return this.http
      .post<any>(`${this.baseUrl}/api/forgot-password`, { email })
      .pipe(
        tap(() => console.log("Forgot password request sent")),
        map((response) => response)
      );
  }

  resetPassword(
    token: string,
    newPassword: string,
    email: string,
    confirmPassword: string
  ): Observable<boolean> {
    return this.http
      .post<any>(`${this.baseUrl}/api/reset-password`, {
        token,
        password: newPassword,
        password_confirmation: confirmPassword,
        email,
      })
      .pipe(
        tap(() => console.log("Password reset request sent")),
        map((response) => response)
      );
  }

  changePassword(
    id: number | string | null,
    password: string,
    newPassword: string,
    confirmPassword: string
  ): Observable<any> {
    return this.http
      .post<any>(`${this.baseUrl}/api/change-password/${id}`, {
        current_password: password,
        password: newPassword,
        password_confirmation: confirmPassword,
      })
      .pipe(
        tap(() => console.log("Password change request sent")),
        catchError((error) => {
          return of({
            success: false,
            error,
            message: error.error?.message || "An unknown error occurred",
          });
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
