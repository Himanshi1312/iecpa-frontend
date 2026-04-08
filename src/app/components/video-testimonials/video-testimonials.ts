import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";

@Component({
  selector: 'app-video-testimonials',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-testimonials.html',
  styleUrl: './video-testimonials.css'
})
export class VideoTestimonials {
  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  videoTestimonials$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices, private sanitizer: DomSanitizer) {
    this.videoTestimonials$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getVideoTestimonialData(page).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
          }),
          map((response: any) =>
            (response?.data?.data || []).map((item: any) => ({
              ...item,
            }))
          ),
          catchError((error) => {
            console.log("Error:", error);
            return of([]);
          })
        )
      ),
      shareReplay(1)
    );
  }
  goToPage(page: number) {
    const state = this.searchState$.getValue();
    this.searchState$.next({ ...state, page });
  }
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  getYoutubeVideoId(url: string): string | null {
    const regExp = /^.*(youtu.be\/|v\/|embed\/|watch\?v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  }

  getYoutubeThumbnail(url: string): string {
    const id = this.getYoutubeVideoId(url);
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }
}
