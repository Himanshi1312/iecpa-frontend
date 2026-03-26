import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { BehaviorSubject, Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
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

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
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
          map((res: any) => ({
            ...res.response,
            image: storageUrl(res.response.image)
          })),
          catchError(err => of(null))
        )
      )
    );
    // Load blog detail


    this.recentPosts$ = this.recentState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getBlogsData(page).pipe(
          tap((res: any) => {
            this.totalPages = res.response.last_page;
            console.log("Recent Blogs Raw:", res.response);
          }),
          map((res: any) =>
            (res.response.data || []).map((item: any) => ({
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


    this.recentPosts$.subscribe(res => {
      console.log("Recent Blogs Loaded:", res);
    });


  }
  goToPage(page: number) {
    const state = this.recentState$.getValue();
    this.recentState$.next({ ...state, page });
  }

}
