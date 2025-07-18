import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-blog-detail',
  standalone: true, // <-- Add this if using Angular standalone components
  imports: [CommonModule],
  templateUrl: './blog-detail.html',
  styleUrls: ['./blog-detail.css']
})
export class BlogDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  blogDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.blogDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getBlogDetail(id).pipe(
        map((res: any) => {
          const blog = res.response;
          return {
            ...blog,
            image: `${this.baseUrl}/storage/${blog.image}`
          };
        }),
        catchError(error => {
          console.error('Error fetching blog detail:', error);
          return of(null);
        })
      ))
    );
  }
}
