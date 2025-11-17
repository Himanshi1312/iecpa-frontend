import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blog-detail.html',
  styleUrls: ['./blog-detail.css']
})
export class BlogDetail {

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  blogDetail$!: Observable<any>;
  recentPosts$!: Observable<any[]>;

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
            image: `${this.baseUrl}/storage/${res.response.image}`
          })),
          catchError(err => of(null))
        )
      )
    );
    // Load blog detail
    this.recentPosts$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id =>
        this.memberServices.getBlogsData(id).pipe(
          map((res: any) => ({
            ...res.response,
            image: `${this.baseUrl}/storage/${res.response.image}`
          })),
          catchError(err => of(null))
        )
      )
    );

    this.recentPosts$.subscribe(res => {
      console.log("Recent Blogs Loaded:", res);
    });

  }
}
