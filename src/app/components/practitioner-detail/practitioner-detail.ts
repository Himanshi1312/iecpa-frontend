import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-practitioner-detail',
  imports: [CommonModule],
  templateUrl: './practitioner-detail.html',
  styleUrl: './practitioner-detail.css'
})
export class PractitionerDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  PractitionerDetail$!: Observable<any>;
  ngOnInit() {
    if (this.PractitionerDetail$) {
      this.PractitionerDetail$.subscribe((members) => {
        console.log("Practitioner Data:", members);
      });
    }
  }
  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.PractitionerDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getPractitionerDetail(id).pipe(
        map((res: any) => {
          const practitioner = res.response;
          console.log('Fetched practitioner detail:', practitioner);
          return {
            ...practitioner,
            image: `${this.baseUrl}/storage/${practitioner.image}`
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
