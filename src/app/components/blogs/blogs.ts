import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, finalize, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { RouterLink } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: "app-blogs",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./blogs.html",
  styleUrl: "./blogs.css",
})
export class Blogs {
  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  blogs$: Observable<any[]>;
  totalPages = 1;
  isLoading = true;
  constructor(private memberServices: MemberServices) {
    this.blogs$ = this.searchState$.pipe(
      tap(() => {
        this.isLoading = true;
      }),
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
}
