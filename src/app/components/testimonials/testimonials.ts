import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";

@Component({
  selector: "app-testimonials",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./testimonials.html",
  styleUrl: "./testimonials.css",
})
export class Testimonials {
  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  testimonials$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices) {
    this.testimonials$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getTestimonialsData(page).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((item: any) => ({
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
