import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HomeServices } from './services/home-services/home-services';
import { environment } from '../environments/environment';
import { Router, NavigationEnd } from '@angular/router';
import { ViewportScroller } from '@angular/common';
import { filter } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  protected title = 'iecpa-frontend';
  faviconUrl: string | null = null;

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  constructor(
    private homeService: HomeServices,
    private router: Router,
    private viewportScroller: ViewportScroller,
    private toastr: ToastrService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.viewportScroller.scrollToPosition([0, 0]);
      this.showFlashMessage();
    });

    if (!isPlatformBrowser(this.platformId)) {
      // Server-side: skip browser-only DOM updates and API calls used for UI-only features
      return;
    }

    this.homeService.getSettings().subscribe((data: any) => {
      console.log('Settings fetched on app init:', data);
      let faviconUrl = data?.response?.image;
      if (!faviconUrl) {
        console.log("No favicon found in API.");
        return;
      }
      if (!faviconUrl.startsWith('http')) {
        faviconUrl = `${this.baseUrl}/images/logo/${faviconUrl}`;
      }

      console.log('Final Favicon URL:', faviconUrl);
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
