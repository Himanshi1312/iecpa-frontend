import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule, Location } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';
import { Router } from "@angular/router";

@Component({
  selector: 'app-manufacturer-detail',
  imports: [CommonModule],
  templateUrl: './manufacturer-detail.html',
  styleUrl: './manufacturer-detail.css'
})
export class ManufacturerDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  manufacturerDetail$!: Observable<any>;
  isLoading = true;
  isRedirecting = false;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices,
    private location: Location,
    private router: Router
  ) {
    this.manufacturerDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => {
        this.isLoading = true;
        this.isRedirecting = false;

        if (!id) {
          this.redirectWithDelay('/manufacturers');
          return of(null);
        }

        return this.memberServices.getManufactureDetail(id).pipe(
          map((res: any) => {
            const blog = res.response;
            if (!this.canViewProfile(blog)) {
              this.redirectWithDelay('/manufacturers');
              return null;
            }
            return {
              ...blog,
              image: `${this.baseUrl}/storage/${blog.image}`
            };
          }),
          catchError(error => {
            console.error('Error fetching blog detail:', error);
            this.redirectWithDelay('/manufacturers');
            return of(null);
          }),
          finalize(() => {
            this.isLoading = false;
          })
        );
      })
    );
  }

  private canViewProfile(member: any): boolean {
    return !!member?.payments?.length && member?.status == 1;
  }

  private navigateBack(fallbackRoute: string): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      this.location.back();
      return;
    }

    this.router.navigate([fallbackRoute]);
  }

  private redirectWithDelay(fallbackRoute: string): void {
    if (this.isRedirecting) {
      return;
    }

    this.isRedirecting = true;
    this.isLoading = false;
    this.setInactiveProfileMessage();

    setTimeout(() => {
      this.navigateBack(fallbackRoute);
    }, 300);
  }

  private setInactiveProfileMessage(): void {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('flash_error', 'This user profile is inactive');
    }
  }
}
