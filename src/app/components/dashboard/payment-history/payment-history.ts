import { Component } from "@angular/core";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { CommonModule } from "@angular/common";
import { environment } from "../../../../environments/environment.development";
import { catchError, map, shareReplay, tap, switchMap } from "rxjs/operators";
import { Observable, of, BehaviorSubject } from "rxjs";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-payment-history",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./payment-history.html",
  styleUrl: "./payment-history.css",
})
export class PaymentHistory {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: "",
  });

  totalPages = 1;
  paymentHistory$: Observable<any[]>;

  constructor(private dashboardServices: Dashboard) {
    const userId = localStorage.getItem("userId");
    this.paymentHistory$ = this.searchState$.pipe(
      switchMap(({ page, search }) =>
        this.dashboardServices.getPaymentHistoryData(userId, page).pipe(
          tap((res: any) => {
            // console.log("API Response:", res);
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((member: any) => ({
              ...member,
              image: `${this.baseUrl}/storage/members/${member.image}`,
            }))
          ),
          catchError((error) => {
            console.error("Error:", error);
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

  search(term: string) {
    this.searchState$.next({ page: 1, search: term }); // Reset to page 1 on new search
  }
}
