import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
@Component({
  selector: 'app-video-testimonials',
  imports: [CommonModule],
  templateUrl: './video-testimonials.html',
  styleUrl: './video-testimonials.css'
})
export class VideoTestimonials {
  @Input() data!: Observable<any[]>;
  constructor(
      private sanitizer: DomSanitizer
    ) {}
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
