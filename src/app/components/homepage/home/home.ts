import { ChangeDetectionStrategy, Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HomeServices } from "../../../services/home-services/home-services";
import { catchError, map, shareReplay } from "rxjs/operators";
import { Observable, of } from "rxjs";
import { PartnerSliderComponent } from "../../shared/partner-slider/partner-slider";
import { CommitteeMembers } from "../committee-members/committee-members";
import { Assistants } from "../assistants/assistants";
import { Manufacturers } from "../manufacturers/manufacturers";
import { Events } from "../events/events";
import { Gallery } from "../gallery/gallery";
import { Videos } from "../videos/videos";
import { Practitioners } from "../practitioners/practitioners";
import { RouterLink } from "@angular/router";
import { ContactUs } from "../../contact-us/contact-us";
import { Blogs } from "../blogs/blogs";
import { Centers } from "../centers/centers";
import { Publications } from "../publications/publications";
import { VideoTestimonials } from "../video-testimonials/video-testimonials";
import { Testimonial } from "../testimonial/testimonial";
import { NgSelectModule } from "@ng-select/ng-select";
import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { MemberServices } from "../../../services/member-services/member-services";
import { storageUrl } from "../../../shared/utils/asset-url";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [
    NgSelectModule,
    CommonModule,
    CommitteeMembers,
    Assistants,
    Manufacturers,
    Events,
    Gallery,
    Videos,
    Practitioners,
    ContactUs,
    Blogs,
    Centers,
    Publications,
    VideoTestimonials,
    Testimonial,
    RouterLink,
    PartnerSliderComponent,
  ],
  templateUrl: "./home.html",
  styleUrls: ["./home.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  homeData$: Observable<any>;
  committee$: Observable<any[]>;
  videos$: Observable<any[]>;
  videosTestimonial$: Observable<any[]>;
  testimonial$: Observable<any[]>;
  gallery$: Observable<any[]>;
  events$: Observable<any[]>;
  assistants$: Observable<any[]>;
  manufacturers$: Observable<any[]>;
  practitioners$: Observable<any[]>;
  publications$: Observable<any[]>;
  posts$: Observable<any[]>;
  centers$: Observable<any[]>;
  MemberPlans$: Observable<any[]>;

  constructor(
    private homeServices: HomeServices,
    private route: ActivatedRoute,
    private meta: Meta,
    private titleService: Title,
    private memberServices: MemberServices
  ) {
    this.homeData$ = this.homeServices.getHomeData().pipe(
      shareReplay(1)
    );

    this.route.data.pipe(takeUntilDestroyed()).subscribe(({ metaData }) => {
      const data = metaData?.data ?? {};
      this.titleService.setTitle(data.meta_title || 'Default Title');

      this.meta.updateTag({ name: 'description', content: data.meta_description });
      this.meta.updateTag({ name: 'keywords', content: data.meta_keywords });
      this.meta.updateTag({ name: 'robots', content: `${data.meta_index}, ${data.meta_follow}` });
      this.meta.updateTag({ property: 'og:title', content: data.og_title });
      this.meta.updateTag({ property: 'og:image', content: data.og_image });
    });

    this.committee$ = this.selectHomeCollection('committee_members', true);
    this.videos$ = this.selectHomeCollection('videos');
    this.videosTestimonial$ = this.selectHomeCollection('video_testimonials');
    this.testimonial$ = this.selectHomeCollection('text_testimonials');
    this.gallery$ = this.selectHomeCollection('galleries', true);
    this.assistants$ = this.selectHomeCollection('assistants', true);
    this.practitioners$ = this.selectHomeCollection('practitioners', true);
    this.manufacturers$ = this.selectHomeCollection('manufacturers', true);
    this.events$ = this.selectHomeCollection('events', true);
    this.posts$ = this.selectHomeCollection('posts', true);
    this.publications$ = this.selectHomeCollection('publications', true);
    this.centers$ = this.selectHomeCollection('centres', true);

    this.MemberPlans$ = this.memberServices.getMembershipPlans().pipe(
      map((response: any) => {
        const item = response?.data || null;

        if (!item) return [];

        return [{
          ...item,
          image: storageUrl(item.image)
        }];
      }),
      catchError((error) => of([])),
      shareReplay(1)
    );
  }

  private selectHomeCollection(key: string, withImage = false): Observable<any[]> {
    return this.homeData$.pipe(
      map((response: any) =>
        (response?.data?.[key] || []).map((item: any) => ({
          ...item,
          ...(withImage && item?.image ? { image: storageUrl(item.image) } : {}),
        }))
      )
    );
  }
}
