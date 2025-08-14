import { Component, Inject, PLATFORM_ID, OnInit } from "@angular/core";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { HomeServices } from "../../../services/home-services/home-services";
import { map, shareReplay } from "rxjs/operators";
import { Observable } from "rxjs";
import { environment } from "../../../../environments/environment.development";
import { CommitteeMembers } from "../committee-members/committee-members";
import { Assistants } from "../assistants/assistants";
import { Manufacturers } from "../manufacturers/manufacturers";
import { Events } from "../events/events";
import { Gallery } from "../gallery/gallery";
import { Videos } from "../videos/videos";
import { Practitioners } from "../practitioners/practitioners";
import { Router, RouterLink } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { FormsModule, NgForm } from "@angular/forms";
import { ContactUs } from "../../contact-us/contact-us";
import { Blogs } from "../blogs/blogs";
import { Centers } from "../centers/centers";
import { Publications } from "../publications/publications";
import { VideoTestimonials } from "../video-testimonials/video-testimonials";
import { Testimonial } from "../testimonial/testimonial";
import { NgSelectModule } from "@ng-select/ng-select";
import { Meta, Title } from "@angular/platform-browser";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [
    NgSelectModule,
    CommonModule,
    FormsModule,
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
  ],
  templateUrl: "./home.html",
  styleUrls: ["./home.css"],
})
export class Home implements OnInit {
  homeData$!: Observable<any>;
  committee$!: Observable<any[]>;
  videos$!: Observable<any[]>;
  videosTestimonial$!: Observable<any[]>;
  testimonial$!: Observable<any[]>;
  gallery$!: Observable<any[]>;
  events$!: Observable<any[]>;
  assistants$!: Observable<any[]>;
  manufacturers$!: Observable<any[]>;
  practitioners$!: Observable<any[]>;
  publications$!: Observable<any[]>;
  posts$!: Observable<any[]>;
  centers$!: Observable<any[]>;

  contact = {
    name: "",
    email: "",
    mobile: "",
    message: "",
  };

  options = [
    { id: 1, name: "Option A" },
    { id: 2, name: "Option B" },
  ];

  selectedOption: number | any;

  addCustomOption = (name: string) => {
    const newOption = {
      id: Math.max(...this.options.map((o) => o.id)) + 1,
      name,
    };
    this.options.push(newOption);
    return newOption;
  };

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(
    private homeServices: HomeServices,
    private router: Router,
    private toastr: ToastrService,
    private meta: Meta,
    private title: Title,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    // ✅ Get meta info (works in SSR)
    this.homeServices.getSettings().subscribe({
      next: (seo) => {
        this.title.setTitle(seo.response.meta_title || "Default Title");

        this.meta.updateTag({
          name: "description",
          content: seo.response.meta_description || "",
        });
        this.meta.updateTag({
          name: "keywords",
          content: seo.response.meta_keywords || "",
        });
        this.meta.updateTag({
          property: "og:title",
          content: seo.response.meta_title || "",
        });
        this.meta.updateTag({
          property: "og:description",
          content: seo.response.meta_description || "",
        });
        this.meta.updateTag({
          property: "og:image",
          content: seo.response.meta_image || "",
        });

        // ✅ Only set URL on browser
        if (isPlatformBrowser(this.platformId)) {
          this.meta.updateTag({
            property: "og:url",
            content: window.location.href,
          });
        }
      },
      error: (err) => {
        console.error("Failed to load meta settings:", err);
      },
    });

    // ✅ Home data observable
    this.homeData$ = this.homeServices.getHomeData().pipe(shareReplay(1));

    this.committee$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.committee_members || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      )
    );

    this.videos$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.videos || []).map((video: any) => ({ ...video }))
      )
    );

    this.videosTestimonial$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.video_testimonials || []).map((video: any) => ({ ...video }))
      )
    );

    this.testimonial$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.text_testimonials || []).map((text: any) => ({ ...text }))
      )
    );

    this.gallery$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.galleries || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      )
    );

    this.assistants$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.assistants || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      )
    );

    this.practitioners$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.practitioners || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      )
    );

    this.manufacturers$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.manufacturers || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      )
    );

    this.events$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.events || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      )
    );

    this.posts$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.posts || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      )
    );

    this.publications$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.publications || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      )
    );

    this.centers$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.centres || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      )
    );
  }

  trackById(index: number, item: any): any {
    return item.id;
  }

  submitForm(form: NgForm): void {
    if (form.valid) {
      this.homeServices.contactForm(this.contact).subscribe({
        next: () => {
          this.toastr.success("Your message has been sent!", "Success");
          form.resetForm();
        },
        error: () => {
          this.toastr.error(
            "There was an error sending your message.",
            "Error"
          );
        },
      });
    } else {
      this.toastr.error(
        "Please fill all required fields correctly.",
        "Validation Error"
      );
    }
  }
}
