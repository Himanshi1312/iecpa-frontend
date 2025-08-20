import { environment } from "../../../environments/environment.development";
import { Injectable } from "@angular/core";
import { Observable, of, BehaviorSubject } from "rxjs";
import { tap, delay, map } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";
import { HttpHeaders } from "@angular/common/http";
import { catchError } from "rxjs/operators";

@Injectable({
  providedIn: "root",
})
export class Dashboard {
  constructor(private http: HttpClient) {}
  getProfileData(id: string | number | null) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member-profile/${id}`,
      {
        withCredentials: false,
      }
    );
  }
  updateProfileData(
    formData: any,
    id: string | number | null
  ): Observable<any> {
    return this.http
      .post<any>(
        `${environment.BACKEND_API_BASE_URL}/api/member-profile-update/${id}`,
        formData
      )
      .pipe(
        map((response) => {
          console.log("Response from register API: ", response);
          return response.success;
        }),
        tap((val) => console.log("Is User Authentication successful: " + val)),
        delay(1000)
      );
  }

  getCenterData(id: string | number | null) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member-centre/${id}`,
      {
        withCredentials: false,
      }
    );
  }
  updateCenterData(formData: any, id: string | number | null): Observable<any> {
    return this.http
      .post<any>(
        `${environment.BACKEND_API_BASE_URL}/api/member-centre/update/${id}`,
        formData
      )
      .pipe(
        map((response) => {
          console.log("Response from register API: ", response);
          return response;
        }),
        tap((val) => console.log("Is User Authentication successful: " + val)),
        delay(1000)
      );
  }
  getPaymentData() {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/bankDetails`,
      {
        withCredentials: false,
      }
    );
  }
  getPaymentHistoryData(user_id: string | number | null, page: number = 1) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member/payment/history/${user_id}?page=${page}`,
      {
        withCredentials: false,
      }
    );
  }
  getMembershipData(user_id: string | number | null) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/membership/${user_id}`,
      {
        withCredentials: false,
      }
    );
  }
}
