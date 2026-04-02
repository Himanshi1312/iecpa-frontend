import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { PartnerSliderComponent } from "../shared/partner-slider/partner-slider";

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [RouterLink, PartnerSliderComponent],
  templateUrl: './about-us.html',
  styleUrl: './about-us.css'
})
export class AboutUs {

}
