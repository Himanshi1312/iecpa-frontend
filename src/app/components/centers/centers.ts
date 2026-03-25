import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { Pipe } from "@angular/core";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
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

  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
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
      switchMap(({ page }) =>
        this.memberServices.getCentersData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
            console.log("Center:", res.response.data[0].link);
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
}
