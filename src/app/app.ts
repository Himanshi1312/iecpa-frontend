import { Component, DestroyRef, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { HomeServices } from './services/home-services/home-services';
import { ViewportScroller } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { logoUrl } from './shared/utils/asset-url';
import { GlobalLoaderComponent } from './shared/components/global-loader/global-loader.component';
import { GlobalLoaderService } from './shared/services/global-loader.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, GlobalLoaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  protected title = 'iecpa-frontend';

  constructor(
    private homeService: HomeServices,
    private router: Router,
    private viewportScroller: ViewportScroller,
    private toastr: ToastrService,
    private loaderService: GlobalLoaderService,
    private destroyRef: DestroyRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit(): void {
    this.router.events.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.loaderService.show({
          message: 'Loading page...',
          subMessage: 'Please wait while we prepare your screen.',
        });
        return;
      }

      if (event instanceof NavigationEnd) {
        this.loaderService.hide();
        this.viewportScroller.scrollToPosition([0, 0]);
        this.showFlashMessage();
        return;
      }

      if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.loaderService.hide();
      }
    });

    if (!isPlatformBrowser(this.platformId)) {
      // Server-side: skip browser-only DOM updates and API calls used for UI-only features
      return;
    }

    this.homeService.getSettings().subscribe((response: any) => {
      console.log('Settings fetched on app init:', response);
      let faviconUrl = response?.data?.image;
      if (!faviconUrl) {
        console.log("No favicon found in API.");
        return;
      }
      faviconUrl = logoUrl(faviconUrl);

      console.log('Final Favicon URL:', faviconUrl);
      this.updateFavicon(faviconUrl);
    });
  }

  updateFavicon(url: string) {
    if (typeof document === 'undefined' || !isPlatformBrowser(this.platformId)) {
      return;
    }

    let link: HTMLLinkElement =
      document.querySelector("link[rel*='icon']") || document.createElement('link');

    link.type = 'image/png';
    link.rel = 'icon';
    link.href = url;

    document.head.appendChild(link);
  }

  private showFlashMessage() {
    if (typeof window === 'undefined' || !isPlatformBrowser(this.platformId)) {
      return;
    }

    const flashError = sessionStorage.getItem('flash_error');

    if (flashError) {
      this.toastr.error(flashError, 'Error');
      sessionStorage.removeItem('flash_error');
    }
  }
}
