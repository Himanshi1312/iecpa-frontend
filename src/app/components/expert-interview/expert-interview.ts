import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import { catchError, map, shareReplay, tap } from "rxjs/operators";
import { switchMap, BehaviorSubject, of } from "rxjs";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";

@Component({
  selector: 'app-expert-interview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expert-interview.html',
  styleUrl: './expert-interview.css'
})
export class ExpertInterview {
  searchState$ = new BehaviorSubject<{ page: number }>({ page: 1 });
  expertVideos$: Observable<any[]>;
  totalPages = 1;
  constructor(private memberServices: MemberServices, private sanitizer: DomSanitizer) {
    this.expertVideos$ = this.searchState$.pipe(
      switchMap(({ page }) =>
        this.memberServices.getExpertInterviewData(page).pipe(
          tap((response: any) => {
            this.totalPages = response?.data?.last_page;
            console.log('expertInterview',response?.data)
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
