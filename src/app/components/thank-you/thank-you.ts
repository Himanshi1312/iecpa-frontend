import { CommonModule, Location } from "@angular/common";
import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { Payment } from "../../services/payment-services/payment";

@Component({
  selector: "app-thank-you",
  templateUrl: "./thank-you.html",
  standalone: true,
  imports: [CommonModule, RouterLink],
})
export class ThankYou implements OnInit {
  paymentId: string | null = null;
  paymentData: any = null;

  constructor(
    private paymentService: Payment,
    private route: ActivatedRoute,
    private location: Location,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const nav = this.router.currentNavigation();
    const queryPaymentId = this.route.snapshot.queryParamMap.get("paymentId");
    const navPaymentId = nav?.extras?.state?.["paymentId"] || null;
    const savedPaymentId = sessionStorage.getItem("last_payment_id");

    this.paymentId = queryPaymentId || navPaymentId || savedPaymentId || null;

    if (!this.paymentId) {
      sessionStorage.setItem(
        "flash_error",
        "Payment details could not be loaded. Please complete the payment again."
      );
      this.goBackSafely();
      return;
    }

    sessionStorage.setItem("last_payment_id", this.paymentId);
    this.fetchPaymentData(this.paymentId);
  }

  fetchPaymentData(paymentId: string): void {
    this.paymentService.sendPaymentDataShow(paymentId).subscribe({
      next: (response: any) => {
        this.paymentData = response?.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("API error:", err);
        sessionStorage.setItem(
          "flash_error",
          "Payment details could not be loaded. Please try again."
        );
        this.goBackSafely();
        this.cdr.detectChanges();
      },
    });
  }

  private goBackSafely(): void {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    this.router.navigate(["/dashboard/payment-history"]);
  }
}
