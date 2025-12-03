import { Component } from '@angular/core';
import { CommonModule } from "@angular/common";
import { MemberServices } from '../../services/member-services/member-services';
import { environment } from '../../../environments/environment.development';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
import { Observable, of, BehaviorSubject, switchMap } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-manufacturers',
  imports: [CommonModule, RouterLink],
  templateUrl: './manufacturers.html',
  styleUrl: './manufacturers.css'
})
export class Manufacturers {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  searchState$ = new BehaviorSubject<{ page: number; search: string }>({
    page: 1,
    search: ''
  })
  manufacturers$: Observable<any[]> = of([]);
  totalPages = 1;

  constructor(private memberServices: MemberServices) {
    this.manufacturers$ = this.searchState$.pipe(
      switchMap(({ page, search }) =>
        this.memberServices.getManufacturersData(page, search).pipe(
          tap((res: any) => {
            console.log('Manufacturers API Response:', res);
            this.totalPages = res.response.last_page;
          }),
          map((res: any) =>
            (res.response.data || []).map((member: any) => ({
              ...member,
              image: `${this.baseUrl}/storage/${member.image}`,
            }))
          ),
          catchError((error) => {
            console.error('Error:', error);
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
    this.searchState$.next({ page: 1, search: term });
  }
}
