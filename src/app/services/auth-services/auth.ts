import { Injectable } from "@angular/core";
import { Observable, of, BehaviorSubject } from "rxjs";
import { tap, delay, map, switchMap, catchError } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { CryptoUtils } from "../../shared/utils/crypto.utils";

@Injectable({ providedIn: "root" })
export class Auth {
  private isUserLoggedInSubject = new BehaviorSubject<boolean>(false);
  baseUrl = environment.BACKEND_API_BASE_URL;
  private static secretKey = environment.ENCRYPTION_KEY || "fallback_secret_key_123!";

  constructor(private http: HttpClient) {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const storedLoginState = sessionStorage.getItem("isUserLoggedIn") === "true";
      this.isUserLoggedInSubject.next(storedLoginState);
    }
  }

  private get xsrfToken(): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(/(^|;\s*)(XSRF-TOKEN)=([^;]*)/);
    return match ? decodeURIComponent(match[3]) : null;
  }

  private initCsrf(): Observable<any> {
    if (this.xsrfToken) return of(true);
    return this.http.get(`${this.baseUrl}/sanctum/csrf-cookie`, {
      withCredentials: true,
      observe: "response",
    });
  }

  clearSessionState(): void {
    if (typeof window === "undefined") {
      this.isUserLoggedInSubject.next(false);
      return;
    }
    CryptoUtils.clearStorage();
    this.isUserLoggedInSubject.next(false);
  }

  register(formData: any): Observable<any> {
    return this.initCsrf().pipe(
      switchMap(() =>
        this.http.post<any>(`${this.baseUrl}/api/store-member`, formData, { withCredentials: true })
      ),
      map((response) => {
        const userId = response?.data?.id ?? null;

        if (userId) {
          CryptoUtils.setUserId(userId);
          CryptoUtils.setUserDetails(response?.data);
        } else {
          console.error("No userId found in response!");
        }
        this.isUserLoggedInSubject.next(true);
        return response;
      }),
      catchError((error) => {
        console.error("Register API failed:", error);
        return of({ success: false, error });
      })
    );
  }

  login(userName: string, password: string): Observable<any> {
    return this.initCsrf().pipe(
      switchMap(() =>
        this.http.post<any>(`${this.baseUrl}/api/login`, {
          email: userName,
          password: password,
        }, { withCredentials: true })
      ),
      map((response) => {
        const isLoggedIn = response?.success;
        const data = response?.data;

        if (isLoggedIn) {
          CryptoUtils.setUserId(data?.id);
          CryptoUtils.setUserDetails(data);
        }

        this.isUserLoggedInSubject.next(!!isLoggedIn);
        return response; // return full response so component can read .success and .message
      }),
      tap((response) => console.log("Is User Authentication successful: " + response?.success)),
      delay(1000)
    );
  }

  logout(): Observable<boolean> {
    return this.http.get<void>(`${this.baseUrl}/api/logout`, { withCredentials: true }).pipe(
      tap(() => this.clearSessionState()),
      map(() => true),
      delay(1000),
      catchError((error) => {
        console.error("Logout failed:", error);
        return of(false);
      })
    );
  }

  forgotPassword(email: string): Observable<boolean> {
    return this.http.post<any>(`${this.baseUrl}/api/forgot-password`, { email });
  }

  resetPassword(
    token: string,
    newPassword: string,
    email: string,
    confirmPassword: string
  ): Observable<boolean> {
    return this.http.post<any>(`${this.baseUrl}/api/reset-password`, {
      token,
      password: newPassword,
      password_confirmation: confirmPassword,
      email,
    });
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
        catchError((error) => {
          return of({
            success: false,
            error,
            message: error.error?.message || "An unknown error occurred",
          });
        })
      );
  }

  get isUserLoggedIn$(): Observable<boolean> {
    return this.isUserLoggedInSubject.asObservable();
  }

  verifyEmail(id: string, hash: string, expires: string, signature: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/api/member/email/verify/${id}/${hash}`,
      { params: { expires, signature }, withCredentials: true }
    ).pipe(
      catchError((error) => {
        return of({
          success: false,
          message: error?.error?.message || "Email verification failed. The link may have expired.",
        });
      })
    );
  }
}
