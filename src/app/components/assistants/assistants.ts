import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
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
  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: "",
  });

  totalPages = 1;
  assistants$: Observable<any[]>;
  isLoading = true;

  constructor(private memberServices: MemberServices, private toastr: ToastrService) {
    this.assistants$ = merge(
      this.searchState$.pipe(take(1)),
      this.searchState$.pipe(skip(1), debounceTime(200))
    ).pipe(
      distinctUntilChanged((prev, curr) => {
        return prev.search === curr.search && prev.page === curr.page;
      }),
      tap(() => {
        this.isLoading = true;
      }),
      switchMap(({ page, search }) =>
        this.memberServices.getAssistentsData(page, search).pipe(
          tap((res: any) => {
            // console.log("API Response:", res);
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((member: any) => ({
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

  search(term: string) {
    this.searchState$.next({ page: 1, search: term });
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
