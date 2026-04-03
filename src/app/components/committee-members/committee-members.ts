import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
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
  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: "",
  });
  committeeMembers$: Observable<any[]>;
  totalPages = 1;
  isLoading = true;

  constructor(
    private memberServices: MemberServices,
    private route: ActivatedRoute,
    private meta: Meta,
    private titleService: Title
  ) {

    // SEO metadata setup
    this.route.data.subscribe(({ metaData }) => {
      const data = metaData?.response ?? {};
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
        return prev.search === curr.search && prev.page === curr.page;
      }),
      tap(() => {
        this.isLoading = true;
      }),

      switchMap(({ page, search }) =>
        this.memberServices.getCommitteeMembersData(page, search).pipe(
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
    console.log("Search input:", term);
    this.searchState$.next({ page: 1, search: term });
  }

}
