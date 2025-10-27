import {
  Component,
  AfterViewInit,
  AfterViewChecked,
  Input,
  ViewChild,
  ElementRef,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { map, switchMap, catchError } from "rxjs/operators";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { Payment as PaymentService } from "../../../services/payment-services/payment";
import { environment } from "../../../../environments/environment.development";
import { ToastrService } from "ngx-toastr";
import { Router } from "@angular/router";

declare const paypal: any;

@Component({
  selector: "app-payment",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./payment.html",
  styleUrls: ["./payment.css"],
})
export class Payment implements AfterViewInit, AfterViewChecked {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  private readonly clientId = environment.PAYPAL_CLIENT_ID;
  private http = inject(HttpClient);

  @Input() amount: string = "10.00";
  @Input() referenceId?: string;

  @ViewChild("paypalContainer", { static: false })
  paypalContainer!: ElementRef;

  bankDetail$!: Observable<any>;
  private isPayPalRendered = false;
  isViewReady = false;

  membershipStatus: string | null = null;
  validityPeriod: { from: string; to: string } | null = null;
  isMembershipValid: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private dashboardServices: Dashboard,
    private paymentService: PaymentService,
    private toastr: ToastrService,
    private router: Router
  ) {
    this.bankDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) =>
        this.dashboardServices.getPaymentData().pipe(
          map((res: any) => {
            const blog = res?.response?.bankdetails;
            return blog
              ? {
                  ...blog,
                  image: `${this.baseUrl}/storage/${blog.image}`,
                }
              : null;
          }),
          catchError((error) => {
            console.error("Error fetching assistant detail:", error);
            this.toastr.error("Failed to load bank details.", "Error");
            return of(null);
          })
        )
      )
    );
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("userRole");

    if (!userId) {
      this.toastr.error("User not logged in", "Error");
      return;
    }
    this.paymentService.plansDataShow().subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const data = res.data;
          switch (userRole) {
            case "practitioner":
              this.amount = data.practitioners_fee || "10.00";
              break;
            case "assistant":
              this.amount = data.assistants_fee || "10.00";
              break;
            case "manufacturer":
              this.amount = data.manufacturers_fee || "10.00";
              break;
            default:
              this.amount = "10.00";
          }
          console.log("Amount set based on role:", this.amount);
        } else {
          this.toastr.error("Failed to fetch plan data.", "Error");
        }
      },
      error: (err) => {
        console.error("Error fetching plan data", err);
        this.toastr.error("Failed to load membership fees.", "Error");
      },
    });

    this.dashboardServices.getMembershipData(userId).subscribe({
      next: (res: any) => {
        if (res.success) {
          const data = res.data;
          this.membershipStatus = data.membership_status;
          this.validityPeriod = data.validity_period;

          const today = new Date().toISOString().split("T")[0];
          this.isMembershipValid =
            data.membership_status === "Active" &&
            data.validity_period.from <= today &&
            data.validity_period.to >= today;

          if (!this.isMembershipValid) {
            this.toastr.warning(
              "Your membership is not active or has expired.",
              "Membership Inactive"
            );
          }

          this.isViewReady = true;
        }
      },
      error: (err) => {
        console.error("Error fetching membership data", err);
        this.toastr.error("Failed to fetch membership info.", "Error");
      },
    });
  }

  ngAfterViewChecked(): void {
    if (!this.isPayPalRendered && this.paypalContainer) {
      this.loadPayPalScript()
        .then(() => this.renderPayPalButton())
        .catch((err) => {
          console.error("PayPal SDK failed to load", err);
          this.toastr.error(
            "Unable to load PayPal. Please try again later.",
            "Load Error"
          );
        });
    }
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

        createOrder: async (data: any, actions: any) => {
          const orderId = await actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: this.amount,
                },
                custom_id: this.referenceId || undefined,
              },
            ],
          });

          const userId = localStorage.getItem("userId");

          this.paymentService
            .sendOrderData({ order_id: orderId, amount: this.amount }, userId)
            .subscribe({
              next: (res: any) => {
                console.log("Order data sent:", res);
                this.toastr.success(
                  "Order created successfully!",
                  "Order Success"
                );
              },
              error: (err: any) => {
                console.error("Failed to send order data", err);
                this.toastr.error("Failed to send order data.", "Order Error");
              },
            });

          return orderId;
        },

        onApprove: async (data: any, actions: any) => {
          try {
            const details = await actions.order.capture();

            this.toastr.success(
              `Payment completed by ${
                details?.payer?.name?.given_name || "user"
              }`,
              "Payment Success"
            );

            this.paymentService.sendPaymentData(details).subscribe({
              next: (res: any) => {
                console.log("Payment data sent to backend:", res);
                this.toastr.success(
                  "Payment data sent to backend!",
                  "Backend Success"
                );
                this.router.navigate(["/thank-you"], {
                  state: { paymentId: details?.id },
                });
              },
              error: (err: any) => {
                console.error("Failed to send payment data", err);
                this.toastr.error(
                  "Failed to send payment data.",
                  "Backend Error"
                );
              },
            });
          } catch (err) {
            console.error("Error during payment approval", err);
            this.toastr.error(
              "Something went wrong after payment approval.",
              "Approval Error"
            );
          }
        },

        onCancel: (data: any) => {
          console.warn("Payment cancelled by user:", data);
          this.toastr.info(
            "You cancelled the payment. No money was taken.",
            "Payment Cancelled"
          );
        },

        onError: (err: any) => {
          console.error("PayPal error occurred:", err);
          this.toastr.error(
            "A PayPal error occurred. Please try again.",
            "PayPal Error"
          );
        },
      })
      .render(this.paypalContainer.nativeElement);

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
