import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-practitioners',
  imports: [CommonModule, RouterLink, CarouselModule],
  templateUrl: './practitioners.html',
  styleUrl: './practitioners.css'
})
export class Practitioners {
  @Input() data!: Observable<any[]>;

  practitionesSlider: OwlOptions = {
    loop: true,
    margin: 20,
    nav: true,
    dots: true,
    autoplay: false,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    autoHeight: false,   // adjusts height automatically
    autoWidth: false,   // keep false for responsive width
    skip_validateItems: true,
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

  ngOnInit() {
    if (this.data) {
      this.data.subscribe((members) => {
        console.log("Practitioners data:", members);
      });
    }
  }

  canViewProfile(member: any): boolean {
    return !!member?.payments?.length && member?.status == 1;
  }
}
