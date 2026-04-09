import { Injectable } from "@angular/core";
import { Observable, of, BehaviorSubject } from "rxjs";
import { tap, delay, map, switchMap, catchError } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { CryptoUtils } from "../../shared/utils/crypto.utils";
import { Dashboard } from "../dashboard-services/dashboard";

@Injectable({ providedIn: "root" })
export class Auth {
  private isUserLoggedInSubject = new BehaviorSubject<boolean>(false);
  private showFirstLoginModalSubject = new BehaviorSubject<boolean>(false);
  
  showFirstLoginModal$ = this.showFirstLoginModalSubject.asObservable();
  baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(
    private http: HttpClient,
    private dashboardService: Dashboard
  ) {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const storedLoginState = sessionStorage.getItem("isUserLoggedIn") === "true";
      this.isUserLoggedInSubject.next(storedLoginState);
    }
  }


  clearSessionState(): void {
    if (typeof window === "undefined") {
      this.isUserLoggedInSubject.next(false);
      return;
    }
    CryptoUtils.clearStorage();
    this.dashboardService.clearProfileCache();
    this.isUserLoggedInSubject.next(false);
    this.triggerFirstLoginModal(false);
  }

  triggerFirstLoginModal(show: boolean): void {
    this.showFirstLoginModalSubject.next(show);
  }

  register(formData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/store-member`, formData);
  }

  login(userName: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/login`, {
      email: userName,
      password: password,
    }).pipe(
      map((response) => {
        const isLoggedIn = response?.success;
        const data = response?.data;

        if (isLoggedIn) {
          CryptoUtils.setUserId(data?.id);
          CryptoUtils.setUserDetails(data);
          if (data?.token) {
            CryptoUtils.setToken(data.token);
          }
        }

        this.isUserLoggedInSubject.next(!!isLoggedIn);
        return response; // return full response so component can read .success and .message
      }),
      tap((response) => console.log("Is User Authentication successful: " + response?.success)),
      delay(1000)
    );
  }

  logout(): Observable<boolean> {
    return this.http.get<void>(`${this.baseUrl}/api/logout`).pipe(
      tap(() => this.clearSessionState()),
      map(() => true),
      delay(1000),
      catchError((error) => {
        console.error("Logout failed:", error);
        return of(false);
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/forgot-password`, { email });
  }

  resetPassword(
    token: string,
    newPassword: string,
    email: string,
    confirmPassword: string
  ): Observable<any> {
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
      });
  }

  get isUserLoggedIn$(): Observable<boolean> {
    return this.isUserLoggedInSubject.asObservable();
  }

  verifyEmail(id: string, hash: string, expires: string, signature: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/api/member/email/verify/${id}/${hash}`,
      { params: { expires, signature } }
    );
  }
}
