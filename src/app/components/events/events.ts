import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MemberServices } from "../../services/member-services/member-services";
import { catchError, finalize, map, shareReplay, tap } from "rxjs/operators";
import { Observable, of, BehaviorSubject, switchMap } from "rxjs";
import { RouterLink } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './events.html',
  styleUrl: './events.css'
})
export class Events {
  searchState$ = new BehaviorSubject<{ pastpage: number; upcomingpage: number; search: string }>({
    upcomingpage: 1,
    pastpage: 1,
    search: "",
  });
  upcomingevents$: Observable<any[]>;
  pastevents$: Observable<any[]>;
  upcomingTotalPages = 1;
  pastTotalPages = 1;
  isLoadingUpcoming = true;
  isLoadingPast = true;

  constructor(private memberServices: MemberServices) {
    this.upcomingevents$ = this.searchState$.pipe(
      tap(() => {
        this.isLoadingUpcoming = true;
      }),
      switchMap(({ upcomingpage, search }) =>
        this.memberServices.getUpcomingEventsData(upcomingpage, search).pipe(
          tap((response: any) => {
            console.log("Events API Response:", response);
            this.upcomingTotalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
            }))
          ),
          catchError((error) => {
            console.error("Error:", error);
            return of([]);
          }),
          finalize(() => {
            this.isLoadingUpcoming = false;
          })
        )
      ),
      shareReplay(1)
    );

    this.pastevents$ = this.searchState$.pipe(
      tap(() => {
        this.isLoadingPast = true;
      }),
      switchMap(({ pastpage, search }) =>
        this.memberServices.getPastEventsData(pastpage, search).pipe(
          tap((response: any) => {
            // console.log("API Response:", res);
            this.pastTotalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((member: any) => ({
              ...member,
              image: storageUrl(member.image),
            }))
          ),
          catchError((error) => {
            console.error("Error:", error);
            return of([]);
          }),
          finalize(() => {
            this.isLoadingPast = false;
          })
        )
      ),
      shareReplay(1)
    );
  }

  goToUpcomingPage(upcomingpage: number) {
    const state = this.searchState$.getValue();
    this.searchState$.next({ ...state, upcomingpage });
  }
  goToPastPage(pastpage: number) {
    const state = this.searchState$.getValue();
    this.searchState$.next({ ...state, pastpage });
  }
}
