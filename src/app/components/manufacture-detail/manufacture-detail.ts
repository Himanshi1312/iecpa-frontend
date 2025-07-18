import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-manufacture-detail',
  imports: [CommonModule],
  templateUrl: './manufacture-detail.html',
  styleUrl: './manufacture-detail.css'
})
export class ManufactureDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  manufactureDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.manufactureDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getManufactureDetail(id).pipe(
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
