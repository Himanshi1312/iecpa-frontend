import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-publications',
  imports: [CommonModule, RouterLink, CarouselModule],
  templateUrl: './publications.html',
  styleUrl: './publications.css'
})
export class Publications {
  @Input() data!: Observable<any[]>;

  publicationSlider: OwlOptions = {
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
        items: 4
      },
      1000: {
        items: 5
      }
    }
  }

}
