import { NavigationEnd, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { Auth } from '../../../services/auth-services/auth';
import { HomeServices } from '../../../services/home-services/home-services';
import { Router } from '@angular/router';
import { filter, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Dashboard } from '../../../services/dashboard-services/dashboard';
import { logoUrl, storageUrl } from '../../../shared/utils/asset-url';
import { CryptoUtils } from '../../../shared/utils/crypto.utils';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {

  data: any = null;
  authToken: string | null = null;
  profileData: any = null;
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private authService: Auth,
    private router: Router,
    private homeService: HomeServices,
    private profileService: Dashboard,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      console.log("Header component running in browser", CryptoUtils.getUserId());
      this.authToken = CryptoUtils.isLoggedIn() ? "true" : null;
      const userId = CryptoUtils.getUserId();
      console.log("User ID from localStorage:", userId);
      if (userId !== null) {
        this.reloadProfileData(userId);
      }
    }

    this.fetchData();

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        if (isPlatformBrowser(this.platformId)) {
          this.authToken = CryptoUtils.isLoggedIn() ? "true" : null;
          const userId = CryptoUtils.getUserId();
          if (userId && (!this.profileData || this.profileData.id !== userId)) {
             this.reloadProfileData(userId);
          } else if (!userId) {
             this.profileData = null;
          }
        }
      });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        if (isPlatformBrowser(this.platformId)) {
          CryptoUtils.clearStorage();
        }
        this.authToken = null;
        this.router.navigate(['/login']);
      }
    });
  }

  fetchData(): void {
    this.homeService.getSettings()
      .pipe(
        map((response: any) => {
          const responseData = response?.data;
          const data = response ? { ...responseData } : null;
          console.log("topheaderData", data);
          data.image = logoUrl(data?.image);
           this.socialLinks(data?.profile_instagram);
           this.socialLinks(data?.profile_fb);
           this.socialLinks(data?.profile_youtube);
           this.socialLinks(data?.profile_linkedin);
           this.socialLinks(data?.profile_twitter);
           this.socialLinks(data?.profile_google);
          return data;
        }),
        catchError((error) => {
          console.error('Error fetching data:', error);
          return of(null); // Gracefully handle errors
        })
      )
      .subscribe((data: any | null) => {
        this.data = data;
        this.cdr.detectChanges();
      });
  }

  reloadProfileData(id?: string | null | number): void {
    console.log("Head Fetching profile data for ID:", id);
    if (!id) return; // Early exit if id is null or undefined
    this.profileService.getProfileData(id).subscribe({
      next: (response: any) => {
        queueMicrotask(() => {
          this.profileData = response?.data
            ? {
                ...response?.data,
                image: response?.data?.image ? storageUrl(response?.data?.image) : null,
              }
            : null;
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Error fetching profile data:', err);
      }
    });
  }

  // Optional sticky header functionality (if required)
  isSticky = false;

  // Uncomment if sticky behavior is required
  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.isSticky = window.scrollY > 120;
    }
  }
   socialLinks(url: string): boolean { 
    if(!url){
      return false;
    }
    return true;
  }
}
