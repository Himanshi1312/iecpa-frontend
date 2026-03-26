import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
import { environment } from "../../../environments/environment.development";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { Observable, of, BehaviorSubject, switchMap } from "rxjs";
import { RouterLink } from "@angular/router";
import { debounceTime, distinctUntilChanged } from "rxjs/operators";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: "app-practitioners",
  imports: [CommonModule, RouterLink],
  templateUrl: "./practitioners.html",
  styleUrl: "./practitioners.css",
})
export class Practitioners {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: "",
  });
  practitioners$: Observable<any[]> = of([]);
  totalPages = 1;

  constructor(private memberServices: MemberServices) {
    this.practitioners$ = this.searchState$.pipe(
      debounceTime(200),

      distinctUntilChanged((prev, curr) => {
        if (curr.search === "") return false;

        return prev.search === curr.search && prev.page === curr.page;
      }),


      switchMap(({ page, search }) =>
        this.memberServices.getPractitionersData(page, search).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
            }))
          ),
          catchError(() => of([]))
        )
      ),

      shareReplay(1)
    );
  }

  ngOnInit() {
    if (this.practitioners$) {
      this.practitioners$.subscribe((members) => {
        console.log("practitioners$ data:", members);
      });
    }
  }

  goToPage(page: number) {
    const state = this.searchState$.getValue();
    this.searchState$.next({ ...state, page });
  }

  search(term: string) {
    console.log("Search input:", term);
    this.searchState$.next({ page: 1, search: term });
  }

  canViewProfile(member: any): boolean {
    return !!member?.payments?.length && member?.status == 1;
  }

}
