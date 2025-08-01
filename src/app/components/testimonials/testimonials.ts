import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { Pipe } from "@angular/core";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { environment } from "../../../environments/environment.development";

@Component({
  selector: "app-testimonials",
  imports: [CommonModule],
  templateUrl: "./testimonials.html",
  styleUrl: "./testimonials.css",
})
export class Testimonials {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  testimonials$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices) {
    this.testimonials$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getTestimonialsData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((item: any) => ({
              ...item,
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
