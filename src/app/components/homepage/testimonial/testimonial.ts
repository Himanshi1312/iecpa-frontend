import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-testimonial',
  standalone: true,
  imports: [CommonModule,CarouselModule],
  templateUrl: './testimonial.html',
  styleUrl: './testimonial.css'
})
export class Testimonial {
  @Input() data!: Observable<any[]>;
  constructor(
  ) { }
  testimonialSlider: OwlOptions = {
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
        items: 2
      },
      1000: {
        items: 2
      }
    }
  }

}
