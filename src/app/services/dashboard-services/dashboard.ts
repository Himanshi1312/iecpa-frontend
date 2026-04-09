import { environment } from "../../../environments/environment";
import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { shareReplay } from "rxjs/operators";

@Injectable({
  providedIn: "root",
})
export class Dashboard {
  private profileDataCache$ = new Map<string | number, Observable<any>>();

  constructor(private http: HttpClient) { }

  getProfileData(id: string | number | null) {
    if (!id) return of(null);
    const key = String(id);
    if (!this.profileDataCache$.has(key)) {
      const request$ = this.http.get(
        `${environment.BACKEND_API_BASE_URL}/api/member-profile/${id}`
      ).pipe(shareReplay(1));
      this.profileDataCache$.set(key, request$);
    }
    return this.profileDataCache$.get(key)!;
  }

  clearProfileCache(id?: string | number | null): void {
    if (id) {
      this.profileDataCache$.delete(String(id));
    } else {
      this.profileDataCache$.clear();
    }
  }
  updateProfileData(
    formData: any,
    id: string | number | null
  ): Observable<any> {
    return this.http.post<any>(
      `${environment.BACKEND_API_BASE_URL}/api/member-profile-update/${id}`,
      formData
    );
  }

  getCenterData(id: string | number | null) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member-centre/${id}`
    );
  }
  updateCenterData(formData: any, id: string | number | null): Observable<any> {
    return this.http.post<any>(
      `${environment.BACKEND_API_BASE_URL}/api/member-centre/update/${id}`,
      formData
    );
  }
  getPaymentData() {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/bankDetails`
    );
  }
  getPaymentHistoryData(
    user_id: string | number | null,
    page: number = 1,
    search: string = ""
  ) {
    const encodedSearch = encodeURIComponent(search.trim());
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member/payment/history/${user_id}?page=${page}&search=${encodedSearch}`
    );
  }
  getMembershipData(user_id: string | number | null) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/membership/${user_id}`
    );
  }
}
