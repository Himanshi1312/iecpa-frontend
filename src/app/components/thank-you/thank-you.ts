import { Component, ChangeDetectorRef } from "@angular/core";
import { Payment } from "../../services/payment-services/payment";
import { CommonModule } from "@angular/common";
import { Router, RouterLink } from "@angular/router";

@Component({
  selector: "app-thank-you",
  templateUrl: "./thank-you.html",
  standalone: true,
  imports: [CommonModule, RouterLink],
})
export class ThankYou {
  paymentId: string | null = null;
  paymentData: any = null;

  constructor(
    private paymentService: Payment,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    const nav = this.router.currentNavigation();
    this.paymentId = nav?.extras?.state?.["paymentId"] || null;

    if (this.paymentId) {
      this.fetchPaymentData(this.paymentId);
    } else {
      console.warn("No paymentId found in navigation state. API not called.");
    }
  }

  fetchPaymentData(paymentId: string): void {
    this.paymentService.sendPaymentDataShow(paymentId).subscribe({
      next: (data: any) => {
        this.paymentData = data?.response;
        console.log("Payment data:", this.paymentData);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("❌ API error:", err);
        this.cdr.detectChanges();
      },
    });
  }
}
