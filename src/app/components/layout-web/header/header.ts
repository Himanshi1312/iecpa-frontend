import { NavigationEnd, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { Auth } from '../../../services/auth-services/auth';
import { environment } from '../../../../environments/environment.development';
import { HomeServices } from '../../../services/home-services/home-services';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { filter, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Dashboard } from '../../../services/dashboard-services/dashboard';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {

  data: any = null;
  authToken: string | null = null;
  profileData: any = null;

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private homeService: HomeServices,
    private profileService: Dashboard,
    private http: HttpClient
  ) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      console.log("Header component running in browser", localStorage.getItem("userId"));
      this.authToken = localStorage.getItem("accessToken") ?? "";
      const userId = localStorage.getItem("userId");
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
          this.authToken = localStorage.getItem("accessToken") ?? "";
        }
      });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('isUserLoggedIn');
          localStorage.removeItem('userId');
        }
        this.authToken = null;
        this.cdr.detectChanges();
        this.router.navigate(['/login']);
      }
    });
  }

  fetchData(): void {
    this.homeService.getSettings()
      .pipe(
        map((res: any) => {
          const data = res?.response;
          console.log("topheaderData", data);
          if (data?.image) {
            data.image = `${this.baseUrl}/images/logo/${data.image}`;
          }
          return data;
        }),
        catchError((error) => {
          console.error('Error fetching data:', error);
          return of(null); // Gracefully handle errors
        })
      )
      .subscribe((data: any | null) => {
        this.data = data;
        this.cdr.detectChanges(); // Fix expression changed error
      });
  }

  getProfileData(id: string | number) {
    return this.http.get(
      `${environment.BACKEND_API_BASE_URL}/api/member-profile/${id}`
    );
  }

  reloadProfileData(id?: string | null | number): void {
    console.log("Head Fetching profile data for ID:", id);
    if (!id) return; // Early exit if id is null or undefined
    this.getProfileData(id).subscribe({
      next: (res: any) => {
        console.log("Head Profile data response:", res);
        this.profileData = res.response;
        console.log("ID:", id, "Profile Data:", this.profileData, this.profileData?.image);
        if (this.profileData?.image) {
          this.profileData.image = `${this.baseUrl}/storage/${this.profileData.image}`;
        }
        this.cdr.detectChanges();  // Fix ExpressionChanged error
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
}
