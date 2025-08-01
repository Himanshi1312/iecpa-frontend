import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-center-detail',
  imports: [CommonModule],
  templateUrl: './center-detail.html',
  styleUrl: './center-detail.css'
})
export class CenterDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  centerDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.centerDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getCenterDetail(id).pipe(
        map((res: any) => {
          const committeeMember = res.response;
          return {
            ...committeeMember,
            image: `${this.baseUrl}/${committeeMember.image}`
          };
        }),
        catchError(error => {
          console.error('Error fetching center detail:', error);
          return of(null);
        })
      ))
    );
  }
}
