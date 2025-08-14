import { Component, AfterViewInit, Input, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { map, switchMap, catchError } from "rxjs/operators";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { environment } from "../../../../environments/environment.development";

declare const paypal: any;

@Component({
  selector: "app-payment",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./payment.html",
  styleUrls: ["./payment.css"],
})
export class Payment implements AfterViewInit {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  private readonly clientId = environment.PAYPAL_CLIENT_ID; // Make sure this is in your environment
  private http = inject(HttpClient);

  @Input() amount: string = "10.00";
  @Input() referenceId?: string;

  bankDetail$!: Observable<any>;
  private isPayPalRendered = false;

  constructor(
    private route: ActivatedRoute,
    private dashboardServices: Dashboard
  ) {
    this.bankDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) =>
        this.dashboardServices.getPaymentData().pipe(
          map((res: any) => {
            const blog = res.response.bankdetails;
            return {
              ...blog,
              image: `${this.baseUrl}/storage/${blog.image}`,
            };
          }),
          catchError((error) => {
            console.error("Error fetching assistant detail:", error);
            return of(null);
          })
        )
      )
    );
  }

  ngAfterViewInit(): void {
    this.loadPayPalScript()
      .then(() => this.renderPayPalButton())
      .catch((err) => {
        console.error("PayPal SDK failed to load", err);
        alert("Unable to load PayPal. Please try again later.");
      });
  }

  private renderPayPalButton(): void {
    if (this.isPayPalRendered) return;

    paypal
      .Buttons({
        style: {
          layout: "vertical",
          color: "gold",
          shape: "rect",
          label: "paypal",
        },

        createOrder: (data: any, actions: any) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: this.amount,
                },
                custom_id: this.referenceId || undefined,
              },
            ],
          });
        },

        onApprove: async (data: any, actions: any) => {
          try {
            const details = await actions.order.capture();
            alert(
              `Payment completed by ${
                details?.payer?.name?.given_name || "user"
              }`
            );

            // Optional: Send transaction to backend
            /*
          this.http.post(`${this.baseUrl}/api/paypal/verify`, {
            orderId: data.orderID,
            payerId: data.payerID,
            transaction: details
          }).subscribe({
            next: (res) => console.log('Server acknowledged payment:', res),
            error: (err) => console.error('Server error:', err)
          });
          */
          } catch (err) {
            console.error("Error during payment approval", err);
            alert("Something went wrong after payment approval.");
          }
        },

        onCancel: (data: any) => {
          console.warn("Payment cancelled by user:", data);
          alert("You cancelled the payment. No money was taken.");
        },

        onError: (err: any) => {
          console.error("PayPal error occurred:", err);
          alert("A PayPal error occurred. Please try again.");
        },
      })
      .render("#paypal-button-container");

    this.isPayPalRendered = true;
  }

  private loadPayPalScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      const existing = document.getElementById("paypal-sdk");
      if (existing) return resolve();

      const script = document.createElement("script");
      script.id = "paypal-sdk";
      script.src = `https://www.paypal.com/sdk/js?client-id=${this.clientId}&currency=USD`;
      script.onload = () => resolve();
      script.onerror = (err) => reject(err);
      document.body.appendChild(script);
    });
  }
}
