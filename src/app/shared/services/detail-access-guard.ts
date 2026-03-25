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
    const hasActiveStatus = item?.status == 1;
    const hasPaymentAccess = !requirePayment || !!item?.payments?.length;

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
