import { Component } from "@angular/core";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { CommonModule } from "@angular/common";
import { catchError, map, shareReplay, tap, switchMap } from "rxjs/operators";
import { Observable, of, BehaviorSubject } from "rxjs";
import { storageUrl } from "../../../shared/utils/asset-url";
import { CryptoUtils } from "../../../shared/utils/crypto.utils";

@Component({
  selector: "app-payment-history",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./payment-history.html",
  styleUrl: "./payment-history.css",
})
export class PaymentHistory {
  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: "",
  });

  totalPages = 1;
  paymentHistory$: Observable<any[]>;

  constructor(private dashboardServices: Dashboard) {
    const userId = CryptoUtils.getUserId();
    this.paymentHistory$ = this.searchState$.pipe(
      switchMap(({ page, search }) =>
        this.dashboardServices.getPaymentHistoryData(userId, page, search).pipe(
          tap((response: any) => {
            // console.log("API Response:", res);
            this.totalPages = response.data.last_page;
          }),
          map((response: any) =>
            (response.data.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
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
