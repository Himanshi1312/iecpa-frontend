import { Injectable } from '@angular/core';
import { environment } from "../../../environments/environment.development";
import { Observable, of, BehaviorSubject } from "rxjs";
import { tap, delay, map } from "rxjs/operators";
import { HttpClient } from "@angular/common/http";
import { HttpHeaders } from "@angular/common/http";
import { catchError } from "rxjs/operators";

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
          formData
        )
        .pipe(
          map((response) => {
            console.log("Response from register API: ", response);
            return response.success;
          }),
          tap((val) => console.log("Order Data Send Successfully." + val)),
          delay(1000)
        );
    }
    sendPaymentData(
      formData: any,
    ): Observable<any> {
      return this.http
        .post<any>(
          `${environment.BACKEND_API_BASE_URL}/api/paypal/capture`,
          formData
        )
        .pipe(
          map((response) => {
            console.log("Response from register API: ", response);
            return response.success;
          }),
          tap((val) => console.log("Payment Data Send Successfully." + val)),
          delay(1000)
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
}
