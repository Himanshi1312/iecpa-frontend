import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule, Location } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';
import { Router } from "@angular/router";

@Component({
  selector: 'app-center-detail',
  imports: [CommonModule],
  templateUrl: './center-detail.html',
  styleUrl: './center-detail.css'
})
export class CenterDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  centerDetail$!: Observable<any>;
  isLoading = true;
  isRedirecting = false;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices,
    private location: Location,
    private router: Router
  ) {
    this.centerDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => {
        this.isLoading = true;
        this.isRedirecting = false;

        if (!id) {
          this.redirectWithDelay('/centers');
          return of(null);
        }

        return this.memberServices.getCenterDetail(id).pipe(
          map((res: any) => {
            const committeeMember = res.response;
            if (!this.canViewProfile(committeeMember)) {
              this.redirectWithDelay('/centers');
              return null;
            }
            return {
              ...committeeMember,
              image: `${this.baseUrl}/${committeeMember.image}`
            };
          }),
          catchError(error => {
            console.error('Error fetching center detail:', error);
            this.redirectWithDelay('/centers');
            return of(null);
          }),
          finalize(() => {
            this.isLoading = false;
          })
        );
      })
    );
  }

  private canViewProfile(item: any): boolean {
    return !!item?.payments?.length && item?.status == 1;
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
      sessionStorage.setItem('flash_error', 'This center is inactive');
    }
  }
}
