import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
import { HomeServices } from "../../services/home-services/home-services";
import { catchError, finalize, map, shareReplay, tap, switchMap, debounceTime, distinctUntilChanged, skip, take } from "rxjs/operators";
import { Observable, of, BehaviorSubject, merge } from "rxjs";
import { RouterLink } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";
import { ToastrService } from "ngx-toastr";

@Component({
  selector: "app-assistants",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./assistants.html",
  styleUrl: "./assistants.css",
})
export class Assistants {
  // Unified state for page and search term
  searchState$ = new BehaviorSubject<{ page: number; search: string; country_id?: string; status?: string }>({
    page: 1,
    search: "",
    country_id: "",
    status: "",
  });

  totalPages = 1;
  assistants$: Observable<any[]>;
  countries$: Observable<any[]>;
  isLoading = true;

  constructor(
    private memberServices: MemberServices,
    private homeServices: HomeServices,
    private toastr: ToastrService
  ) {
    this.countries$ = this.homeServices.getCountryData().pipe(
      map((response: any) => response?.data?.response || []),
      catchError(() => of([]))
    );
    this.assistants$ = merge(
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
        this.memberServices.getAssistentsData(page, search, { country_id, status }).pipe(
          tap((response: any) => {
            // console.log("API Response:", res);
            this.totalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
            }))
          ),
          catchError((error) => {
            console.error("Error:", error);
            return of([]);
          }),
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
