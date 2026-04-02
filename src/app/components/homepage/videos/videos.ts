import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';



@Component({
  selector: 'app-videos',
  standalone: true,
  imports: [CommonModule, CarouselModule],
  templateUrl: './videos.html',
  styleUrl: './videos.css'
})
export class Videos {
  @Input() data!: Observable<any[]>;

  ngOnInit() {
    if (this.data) {
      this.data.subscribe((video) => {
        console.log("Doctor Videos:", video);
      });
    }
  }
  constructor(
    private sanitizer: DomSanitizer
  ) { }
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
  doctorVideoSlider: OwlOptions = {
    loop: true,
    margin: 20,
    nav: true,
    dots: true,
    autoplay: false,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    autoHeight: true,   // adjusts height automatically
    autoWidth: false,
    skip_validateItems: true,  // keep false for responsive width
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      },
      1000: {
        items: 3
      }
    }
  }

  getYoutubeVideoId(url: string): string | null {
    if (!url) return null;
    const regExp =
      /^.*(?:youtu.be\/|v\/|embed\/|watch\?v=)([^#&?]{11}).*/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  }

  getYoutubeThumbnail(url: string): string {
    const id = this.getYoutubeVideoId(url);

    return id
      ? `https://img.youtube.com/vi/${id}/hqdefault.jpg`
      : "assets/no-video.png";   // fallback (never undefined)
  }


}
