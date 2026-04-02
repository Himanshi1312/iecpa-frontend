import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { OwlOptions, CarouselModule } from 'ngx-owl-carousel-o';


@Component({
  selector: "app-committee-members",
  standalone: true,
  imports: [CommonModule, RouterLink, CarouselModule],
  templateUrl: "./committee-members.html",
  styleUrl: "./committee-members.css",

})
export class CommitteeMembers {
  @Input() data!: Observable<any[]>;

  committeSlider: OwlOptions = {
    loop: true,
    margin: 20,
    nav: true,
    navText: [
      '<i class="fa fa-chevron-left"></i>',
      '<i class="fa fa-chevron-right"></i>'
    ],
    dots: true,
    autoplay: false,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    autoHeight: false,
    autoWidth: false,
    skip_validateItems: true,
    responsive: {
      0: { items: 1, autoWidth: false },
      600: { items: 2, autoWidth: false },
      1000: { items: 4, autoWidth: false },
    },
  }

  ngOnInit() {
    if (this.data) {
      this.data.subscribe((members) => {
        console.log("Committee Members Data:", members);
      });
    }
  }

}
