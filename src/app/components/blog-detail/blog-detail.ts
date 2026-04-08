import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { BehaviorSubject, Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { ActivatedRoute } from '@angular/router';
import { RouterLink } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blog-detail.html',
  styleUrls: ['./blog-detail.css']
})
export class BlogDetail {
  recentState$ = new BehaviorSubject<{ page: number }>({ page: 1 });

  blogDetail$!: Observable<any>;
  recentPosts$!: Observable<any[]>;
  totalPages: any;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {

    // Load blog detail
    this.blogDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id =>
        this.memberServices.getBlogDetail(id).pipe(
          map((response: any) => ({
            ...response?.data,
            image: storageUrl(response?.data?.image)
          })),
          catchError(err => of(null))
        )
      )
    );
    // Load blog detail


    this.recentPosts$ = this.recentState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getBlogsData(page).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
            console.log("Recent Blogs Raw:", response?.data);
          }),
          map((response: any) =>
            (response?.data?.data || []).map((item: any) => ({
              ...item,
              image: storageUrl(item.image),
            }))
          ),
          catchError(err => {
            console.error("Error loading recent posts:", err);
            return of([]);
          })
        )
      )
    );


    this.recentPosts$.subscribe(response => {
      console.log("Recent Blogs Loaded:", response);
    });


  }
  goToPage(page: number) {
    const state = this.recentState$.getValue();
    this.recentState$.next({ ...state, page });
  }

}
