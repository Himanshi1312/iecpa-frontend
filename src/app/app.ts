import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HomeServices } from './services/home-services/home-services';
import { environment } from '../environments/environment.development';
import { Router, NavigationEnd } from '@angular/router';
import { ViewportScroller } from '@angular/common';
import { filter } from 'rxjs';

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
  constructor(private homeService: HomeServices, private router: Router, private viewportScroller: ViewportScroller) { }

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.viewportScroller.scrollToPosition([0, 0]);
    });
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
    let link: HTMLLinkElement =
      document.querySelector("link[rel*='icon']") || document.createElement('link');

    link.type = 'image/png';
    link.rel = 'icon';
    link.href = url;

    document.head.appendChild(link);
  }
}
