import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { Pipe } from "@angular/core";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-centers',
  imports: [CommonModule, RouterLink],
  templateUrl: './centers.html',
  styleUrl: './centers.css'
})
export class Centers {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  centers$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices) {
    this.centers$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getCentersData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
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
}
