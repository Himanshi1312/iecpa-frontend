import { inject } from "@angular/core";
import { DetailAccessGuard } from "../services/detail-access-guard";

export abstract class ProtectedDetailPage {
  protected readonly detailAccessGuard = inject(DetailAccessGuard);

  isLoading = true;
  isRedirecting = false;

  protected startLoading(): void {
    this.isLoading = true;
    this.isRedirecting = false;
  }

  protected stopLoading(): void {
    this.isLoading = false;
  }

  protected canViewProfile(
    item: any,
    options: { requirePayment?: boolean } = {}
  ): boolean {
    return this.detailAccessGuard.canViewProfile(item, options);
  }

  protected redirectInactive(fallbackRoute: string, message: string): null {
    if (this.isRedirecting) {
      return null;
    }

    this.isRedirecting = true;
    this.isLoading = false;
    this.detailAccessGuard.redirectBackWithFlash(fallbackRoute, message);
    return null;
  }
}
