import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
import { HomeServices } from "../../services/home-services/home-services";
import { catchError, finalize, map, shareReplay, tap, skip, take } from "rxjs/operators";
import { Observable, of, BehaviorSubject, switchMap, merge } from "rxjs";
import { RouterLink } from "@angular/router";
import { debounceTime, distinctUntilChanged } from "rxjs/operators";
import { storageUrl } from "../../shared/utils/asset-url";
import { ToastrService } from "ngx-toastr";
@Component({
  selector: "app-practitioners",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./practitioners.html",
  styleUrl: "./practitioners.css",
})
export class Practitioners {
  searchState$ = new BehaviorSubject<{ page: number; search: string; country_id?: string; status?: string }>({
    page: 1,
    search: "",
    country_id: "",
    status: "",
  });
  practitioners$: Observable<any[]> = of([]);
  countries$: Observable<any[]>;
  totalPages = 1;
  isLoading = true;

  constructor(
    private memberServices: MemberServices, 
    private homeServices: HomeServices,
    private toastr: ToastrService
  ) {
    this.countries$ = this.homeServices.getCountryData().pipe(
      map((response: any) => response?.data || []),
      catchError(() => of([]))
    );
    this.practitioners$ = merge(
      this.searchState$.pipe(take(1)),
      this.searchState$.pipe(skip(1), debounceTime(200))
    ).pipe(

      distinctUntilChanged((prev, curr) => {
        return prev.search === curr.search && prev.page === curr.page && prev.country_id === curr.country_id && prev.status === curr.status;
      }),
      tap(() => {
        this.isLoading = true;
      }),

      switchMap(({ page, search, country_id, status }) =>
        this.memberServices.getPractitionersData(page, search, { country_id, status }).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
            }))
          ),
          catchError(() => of([])),
          finalize(() => {
            this.isLoading = false;
          })
        )
      ),

      shareReplay(1)
    );
  }

  goToPage(page: number) {
    const state = this.searchState$.getValue();
    this.searchState$.next({ ...state, page });
  }

  search(term: string, countryId: string, status: string) {
    this.searchState$.next({ page: 1, search: term, country_id: countryId, status: status });
  }

  reset(searchInput: HTMLInputElement, countrySelect: HTMLSelectElement, statusSelect: HTMLSelectElement) {
    searchInput.value = '';
    countrySelect.value = '';
    statusSelect.value = '';
    this.searchState$.next({ page: 1, search: '', country_id: '', status: '' });
  }

  canViewProfile(member: any): boolean {
    return Number(member?.paymentStatus) === 1 && Number(member?.status) === 1;
  }

  handleProfileClick(member: any, event: Event) {
    if (!this.canViewProfile(member)) {
      event.preventDefault();
      this.toastr.error("This member's profile is currently locked due to inactive membership, Please check back later.");
    }
  }

}
