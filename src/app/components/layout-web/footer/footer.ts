import { Component, OnInit, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { CommonModule } from "@angular/common";
import { Router, RouterLink } from "@angular/router";
import { catchError, map, Observable, of, shareReplay } from "rxjs";
import { HomeServices } from "../../../services/home-services/home-services";
import { logoUrl } from "../../../shared/utils/asset-url";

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
      this.isUserFirstLogin = localStorage.getItem('iecpaUserFirstLogin') === 'true';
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

  constructor(
    private router: Router,
    private footerDataService: HomeServices,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  goToPayment() {
    this.router.navigate(["dashboard/payment"]);
  }
  socialLinks(url: string): boolean {
    if (!url) {
      return false;
    }
    return true;
  }
}
