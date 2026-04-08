import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";
import { ActivatedRoute } from '@angular/router';
import { storageUrl } from "../../shared/utils/asset-url";


@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './event-detail.html',
  styleUrl: './event-detail.css'
})
export class EventDetail {
  eventDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private memberServices: MemberServices) {
    this.eventDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.memberServices.getEventDetail(id).pipe(
        map((response: any) => {
          const event = response?.data;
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
