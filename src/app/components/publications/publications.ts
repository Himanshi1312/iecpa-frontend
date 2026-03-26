import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { Pipe } from "@angular/core";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { environment } from "../../../environments/environment.development";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: 'app-publications',
  imports: [CommonModule],
  templateUrl: './publications.html',
  styleUrl: './publications.css'
})
export class Publications {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  publications$: Observable<any[]>;
  ngOnInit() {
    if (this.publications$) {
      this.publications$.subscribe((res) => {
        console.log("publications Data:", res);
      });
    }
  }
  totalPages = 1;
  constructor(private memberServices: MemberServices) {
    this.publications$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getPublicationsData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((item: any) => ({
              ...item,
              path: storageUrl(item.path),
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

  openPdfInNewTab(pdfUrl: string): void {
    if (!pdfUrl || typeof pdfUrl !== 'string') {
      console.error("Invalid PDF URL");
      return;
    }

    window.open(pdfUrl, '_blank');
  }

}
