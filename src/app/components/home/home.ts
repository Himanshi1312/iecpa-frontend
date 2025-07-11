import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeServices } from '../../services/home-services/home-services';
import { map, shareReplay, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  homeData$: Observable<any>;
  committee$: Observable<any[]>;
  videos$: Observable<any[]>;
  gallery$: Observable<any[]>;

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(private homeServices: HomeServices) {
    // Fetch and log home data
    this.homeData$ = this.homeServices.getHomeData().pipe(
      tap(data => console.log('Home data:', data)),
      shareReplay(1)
    );

    // Committee data
    this.committee$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.committee_members || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/images/members/${member.image}`
        }))
      ),
      tap(data => console.log('Committee members:', data))
    );

    // Video data
    this.videos$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.videos || []).map((video: any) => ({
          ...video,
        }))
      ),
      tap(data => console.log('Videos:', data))
    );

    // Gallery data
    this.gallery$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.galleries || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/images/gallery/${item.image}`
        }))
      ),
      tap(data => console.log('Gallery:', data))
    );
  }

  trackById(index: number, item: any): any {
    return item.id;
  }
}
