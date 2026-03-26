import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';
import { storageUrl } from "../../shared/utils/asset-url";


@Component({
  selector: 'app-event-detail',
  imports: [CommonModule],
  templateUrl: './event-detail.html',
  styleUrl: './event-detail.css'
})
export class EventDetail {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  eventDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.eventDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getEventDetail(id).pipe(
        map((res: any) => {
          const event = res.response;
          return {
            ...event,
            image: storageUrl(event.image)
          };
        }),
        catchError(error => {
          console.error('Error fetching event detail:', error);
          return of(null);
        })
      ))
    );
  }
}
