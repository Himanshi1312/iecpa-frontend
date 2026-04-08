import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { PartnerSliderComponent } from "../shared/partner-slider/partner-slider";
import { HomeServices } from "../../services/home-services/home-services";
import { Observable, shareReplay, map } from "rxjs";
import { storageUrl } from "../../shared/utils/asset-url";
import { CommonModule } from "@angular/common";
import { CommitteeMembers } from "../homepage/committee-members/committee-members";
import { Testimonial } from "../homepage/testimonial/testimonial";

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [RouterLink, PartnerSliderComponent, CommonModule, CommitteeMembers, Testimonial],
  templateUrl: './about-us.html',
  styleUrl: './about-us.css'
})
export class AboutUs {
  activeTab: number = 1;
  committee$: Observable<any[]>;
  testimonial$: Observable<any[]>;
  settings$: Observable<any>;

  constructor(private homeServices: HomeServices) {
    const homeData$ = this.homeServices.getHomeData().pipe(shareReplay(1));

    this.committee$ = homeData$.pipe(
      map((response: any) =>
        (response?.data?.committee_members || []).map((item: any) => ({
          ...item,
          ...(item?.image ? { image: storageUrl(item.image) } : {}),
        }))
      )
    );

    this.testimonial$ = homeData$.pipe(
      map((response: any) => response?.data?.text_testimonials || [])
    );

    this.settings$ = this.homeServices.getSettings().pipe(
      map((response: any) => response?.data ?? response),
      shareReplay(1)
    );
  }

  setActiveTab(tabIndex: number) {
    this.activeTab = tabIndex;
  }
}
