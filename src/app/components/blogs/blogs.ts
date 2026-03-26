import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { RouterLink } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: "app-blogs",
  imports: [CommonModule, RouterLink],
  templateUrl: "./blogs.html",
  styleUrl: "./blogs.css",
})
export class Blogs {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  blogs$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices) {
    this.blogs$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getBlogsData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
            console.log('blogsData', res.response)
          }),
          map((res: any) =>
            (res.response.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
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
}
