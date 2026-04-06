import { Injectable } from '@angular/core';
import { environment } from "../../../environments/environment";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class Payment {
  constructor(private http: HttpClient) {}
    sendOrderData(
      formData: any,
      id: string | number | null
    ): Observable<any> {
      return this.http
        .post<any>(
          `${environment.BACKEND_API_BASE_URL}/api/paypal/order?user_id=${id}`,
          formData,
          { withCredentials: false }
        )
        .pipe(
          map((response) => response)
        );
    }
    sendPaymentData(
      formData: any,
    ): Observable<any> {
      return this.http
        .post<any>(
          `${environment.BACKEND_API_BASE_URL}/api/paypal/capture`,
          formData,
          { withCredentials: false }
        )
        .pipe(
          map((response) => response)
        );
    }

    uploadPaymentReceipt(formData: FormData, userId: string | null): Observable<any> {
      return this.http
        .post<any>(
          `${environment.BACKEND_API_BASE_URL}/api/payment-receipt/upload?user_id=${userId ?? ""}`,
          formData,
          { withCredentials: false }
        )
        .pipe(
          map((response) => response)
        );
    }

    sendPaymentDataShow(paymentId:string) {
      return this.http.get(
        `${environment.BACKEND_API_BASE_URL}/api/thankyou/${paymentId}`,
        {
          withCredentials: false,
        }
      );
    }
    plansDataShow() {
      return this.http.get(
        `${environment.BACKEND_API_BASE_URL}/api/member-plan-fee`,
        {
          withCredentials: false,
        }
      );
    }

    checkPaymentConfig(): Observable<any> {
      return this.http.get(
        `${environment.BACKEND_API_BASE_URL}/api/paypal/health`,
        { withCredentials: false }
      );
    }
}
