import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { Pipe } from "@angular/core";
import { catchError, debounceTime, distinctUntilChanged, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { RouterLink } from "@angular/router";
import { ActivatedRoute } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";

@Component({
  selector: "app-centers",
  imports: [CommonModule, RouterLink],
  templateUrl: "./centers.html",
  styleUrl: "./centers.css",
})
export class Centers {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number, search: string }>({
    page: 1,
    search: "",
  });
  centers$: Observable<any[]>;
  totalPages = 1;
  constructor(
    private memberServices: MemberServices,
    private route: ActivatedRoute,
    private meta: Meta,
    private titleService: Title
  ) {
    // SEO metadata setup
    this.route.data.subscribe(({ metaData }) => {
      const data = metaData.response;
      console.log("centers", data);
      this.titleService.setTitle(data.meta_title || "Default Title");

      this.meta.addTags([
        { name: "description", content: data.meta_description },
        { name: "keywords", content: data.meta_keywords },
        { name: "robots", content: `${data.meta_index}, ${data.meta_follow}` },
        { property: "og:title", content: data.og_title },
        { property: "og:image", content: data.og_image },
      ]);
    });

    this.centers$ = this.searchState$.pipe(
      debounceTime(200),

      distinctUntilChanged((prev, curr) => {
        if (curr.search === "") return false;
        return prev.search === curr.search && prev.page === curr.page;
      }),

      switchMap(({ page, search }) =>
        this.memberServices.getCentersData(page, search).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
            console.log("Center:", res.response.data[0]);
          }),
          map((res: any) =>
            (res.response.data || []).map((item: any) => ({
              ...item,
              image: `${this.baseUrl}/storage/${item.image}`,
            }))
          ),
          catchError((error) => {
            console.log("Error:", error);
            return of([]);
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
    return !!item?.payments?.length && item?.status == 1;
  }
  search(term: string) {
    console.log("Search input:", term);
    this.searchState$.next({ page: 1, search: term });
  }

}
