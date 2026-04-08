import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, debounceTime, distinctUntilChanged, finalize, map, shareReplay, tap, skip, take } from "rxjs/operators";
import { switchMap, BehaviorSubject, of, merge } from "rxjs";
import { RouterLink } from "@angular/router";
import { ActivatedRoute } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: "app-centers",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./centers.html",
  styleUrl: "./centers.css",
})
export class Centers {
  searchState$ = new BehaviorSubject<{ page: number, search: string }>({
    page: 1,
    search: "",
  });
  centers$: Observable<any[]>;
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

    this.centers$ = merge(
      this.searchState$.pipe(take(1)),
      this.searchState$.pipe(skip(1), debounceTime(200))
    ).pipe(

      distinctUntilChanged((prev, curr) => {
        if (curr.search === "") return false;
        return prev.search === curr.search && prev.page === curr.page;
      }),
      tap(() => {
        this.isLoading = true;
      }),

      switchMap(({ page, search }) =>
        this.memberServices.getCentersData(page, search).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
            console.log("Center:", response?.data?.data[0], search);
          }),
          map((response: any) =>
            (response?.data?.data || []).map((item: any) => ({
              ...item,
              image: storageUrl(item.image),
            }))
          ),
          catchError((error) => {
            console.log("Error:", error);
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

  canViewProfile(item: any): boolean {
    return item?.status?.toString() === "1";
  }

  search(term: string) {
    console.log("Search input:", term);
    this.searchState$.next({ page: 1, search: term });
  }

}
