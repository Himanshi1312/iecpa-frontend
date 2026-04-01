import { Injectable } from "@angular/core";
import { Location } from "@angular/common";
import { Router } from "@angular/router";

@Injectable({ providedIn: "root" })
export class DetailAccessGuard {
  constructor(
    private location: Location,
    private router: Router
  ) { }

  canViewProfile(
    item: any,
    options: { requirePayment?: boolean } = {}
  ): boolean {
    const { requirePayment = true } = options;
    const hasActiveStatus = Number(item?.status) === 1;
    const paymentStatus = Number(item?.paymentStatus);
    const hasPaymentAccess = !requirePayment || paymentStatus === 1;

    return hasActiveStatus && hasPaymentAccess;
  }

  redirectBackWithFlash(
    fallbackRoute: string,
    message: string,
    delay = 300
  ): void {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("flash_error", message);
    }

    setTimeout(() => {
      if (typeof window !== "undefined" && window.history.length > 1) {
        this.location.back();
        return;
      }

      this.router.navigate([fallbackRoute]);
    }, delay);
  }
}
