import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { CarouselModule, OwlOptions } from "ngx-owl-carousel-o";
import {
  DEFAULT_PARTNER_LOGOS,
  DEFAULT_PARTNER_SLIDER_OPTIONS,
  PartnerLogo,
} from "./partner-slider.data";

@Component({
  selector: "app-partner-slider",
  standalone: true,
  imports: [CommonModule, CarouselModule],
  templateUrl: "./partner-slider.html",
  styleUrl: "./partner-slider.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartnerSliderComponent {
  @Input() partnerSlider: OwlOptions = DEFAULT_PARTNER_SLIDER_OPTIONS;
  @Input() partnerLogos: PartnerLogo[] = DEFAULT_PARTNER_LOGOS;

  trackByLogo = (_index: number, logo: PartnerLogo) => logo.src;
}
