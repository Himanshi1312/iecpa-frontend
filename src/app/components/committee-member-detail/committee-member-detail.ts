import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';
import { storageUrl } from "../../shared/utils/asset-url";

@Component({
  selector: 'app-committee-member-detail',
  imports: [CommonModule],
  templateUrl: './committee-member-detail.html',
  styleUrl: './committee-member-detail.css'
})
export class CommitteeMemberDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  committeeMemberDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.committeeMemberDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getCommitteeMemberDetail(id).pipe(
        map((res: any) => {
          const committeeMember = res.response;
          console.log('Fetched committeeMember detail:', committeeMember);
          return {
            ...committeeMember,
            image: storageUrl(committeeMember.image)
          };
        }),
        catchError(error => {
          console.error('Error fetching committeeMember detail:', error);
          return of(null);
        })
      ))
    );
  }
}
