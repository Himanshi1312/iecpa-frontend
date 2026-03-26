import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';
import { Fancybox } from "@fancyapps/ui/dist/fancybox/";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
@Component({
  selector: 'app-video-testimonials',
  imports: [CommonModule, CarouselModule],
  templateUrl: './video-testimonials.html',
  styleUrl: './video-testimonials.css'
})
export class VideoTestimonials {
  @Input() data!: Observable<any[]>;

  ngOnInit() {
    if (this.data) {
      this.data.subscribe((video) => {
        console.log("Videos Testimonials:", video);
      });
    }
  }

  videoSlider: OwlOptions = {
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

  constructor(
    private sanitizer: DomSanitizer
  ) { }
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
