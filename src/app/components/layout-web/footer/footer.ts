import { Component, OnInit, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { CommonModule } from "@angular/common";
import { Router, RouterLink } from "@angular/router";
import { catchError, map, Observable, of, shareReplay, Subscription } from "rxjs";
import { HomeServices } from "../../../services/home-services/home-services";
import { Auth } from "../../../services/auth-services/auth";
import { logoUrl } from "../../../shared/utils/asset-url";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, inject } from '@angular/core';

@Component({
  selector: "app-footer",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./footer.html",
  styleUrls: ["./footer.css"]
})
export class Footer implements OnInit {
  data$!: Observable<any | null>;
  isUserFirstLogin: boolean = false;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Check once on load
      this.isUserFirstLogin = localStorage.getItem('iecpaUserFirstLogin') === 'true';
      
      // Subscribe to reactive updates
      this.authService.showFirstLoginModal$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(show => {
          if (show) {
            // Re-read bit when triggered to ensure accuracy
            this.isUserFirstLogin = localStorage.getItem('iecpaUserFirstLogin') === 'true';
            this.showModal();
          }
        });
    }
    this.data$ = this.footerDataService.getSettings().pipe(
      map((response: any) => {
        const responseData = response?.data;
        const data = responseData ? { ...responseData } : null;

        if (data) {
          data.image = logoUrl(data?.image);
          this.socialLinks(data?.profile_instagram);
          this.socialLinks(data?.profile_fb);
          this.socialLinks(data?.profile_youtube);
          this.socialLinks(data?.profile_linkedin);
          this.socialLinks(data?.profile_twitter);
          this.socialLinks(data?.profile_google);

          console.log("Footer data fetched successfully:", data);
        }

        return data;
      }),
      catchError((error) => {
        console.error("Error fetching data:", error);
        return of(null);
      }),
      shareReplay(1)
    );
  }

  private destroyRef = inject(DestroyRef);

  constructor(
    public router: Router,
    private footerDataService: HomeServices,
    private authService: Auth,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  isProfilePage(): boolean {
    return this.router.url.includes('/dashboard');
  }

  isLoginPage(): boolean {
    return this.router.url === '/login';
  }

  private showModal(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(() => {
      const modalElement = document.getElementById('registerSuccessModal');
      if (modalElement) {
        const modal = new (window as any).bootstrap.Modal(modalElement);
        
        // Listen for modal close (X button, backdrop, etc.) to clear state
        modalElement.addEventListener('hidden.bs.modal', () => {
          this.clearFirstLoginState();
        }, { once: true });

        modal.show();
      }
    }, 500);
  }

  clearFirstLoginState(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('iecpaUserFirstLogin');
      this.isUserFirstLogin = false;
      this.authService.triggerFirstLoginModal(false);
    }
  }

  goToPayment() {
    this.clearFirstLoginState();
    this.router.navigate(["/dashboard/payment"]);
  }
  socialLinks(url: string): boolean {
    if (!url) {
      return false;
    }
    return true;
  }
}
