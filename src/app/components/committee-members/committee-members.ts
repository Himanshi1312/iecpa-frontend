import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
import { HomeServices } from "../../services/home-services/home-services";
import { catchError, debounceTime, distinctUntilChanged, finalize, map, shareReplay, tap } from "rxjs/operators";
import { Observable, of, BehaviorSubject, switchMap, merge } from "rxjs";
import { skip, take } from "rxjs/operators";
import { RouterLink } from "@angular/router";
import { ActivatedRoute } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: "app-committee-members",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./committee-members.html",
  styleUrl: "./committee-members.css",
})
export class CommitteeMembers {
  // currentPage$ = new BehaviorSubject<number>(1);
  searchState$ = new BehaviorSubject<{ page: number; search: string; country_id?: string; }>({
    page: 1,
    search: "",
    country_id: "",
  });
  committeeMembers$: Observable<any[]>;
  countries$: Observable<any[]>;
  totalPages = 1;
  isLoading = true;

  constructor(
    private memberServices: MemberServices,
    private homeServices: HomeServices,
    private route: ActivatedRoute,
    private meta: Meta,
    private titleService: Title
  ) {
    this.countries$ = this.homeServices.getCountryData().pipe(
      map((response: any) => response?.data?.response || []),
      catchError(() => of([]))
    );

    // SEO metadata setup
    this.route.data.subscribe(({ metaData }) => {
      const data = metaData?.data ?? {};
      this.titleService.setTitle(data.meta_title || "Default Title");

      this.meta.addTags([
        { name: "description", content: data.meta_description },
        { name: "keywords", content: data.meta_keywords },
        { name: "robots", content: `${data.meta_index}, ${data.meta_follow}` },
        { property: "og:title", content: data.og_title },
        { property: "og:image", content: data.og_image },
      ]);
    });

    this.committeeMembers$ = merge(
      this.searchState$.pipe(take(1)),
      this.searchState$.pipe(skip(1), debounceTime(200))
    ).pipe(

      distinctUntilChanged((prev, curr) => {
        return prev.search === curr.search && prev.page === curr.page && prev.country_id === curr.country_id;
      }),
      tap(() => {
        this.isLoading = true;
      }),

      switchMap(({ page, search, country_id }) =>
        this.memberServices.getCommitteeMembersData(page, search, { country_id }).pipe(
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

  search(term: string, countryId: string) {
    this.searchState$.next({ page: 1, search: term, country_id: countryId });
  }

  reset(searchInput: HTMLInputElement, countrySelect: HTMLSelectElement) {
    searchInput.value = '';
    countrySelect.value = '';
    this.searchState$.next({ page: 1, search: '', country_id: '' });
  }

}
