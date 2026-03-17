import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HomeServices } from "../../../services/home-services/home-services";
import { catchError, map, shareReplay, switchMap, tap } from "rxjs/operators";
import { Observable, of, pipe } from "rxjs";
import { environment } from "../../../../environments/environment.development";
import { CommitteeMembers } from "../committee-members/committee-members";
import { Assistants } from "../assistants/assistants";
import { Manufacturers } from "../manufacturers/manufacturers";
import { Events } from "../events/events";
import { Gallery } from "../gallery/gallery";
import { Videos } from "../videos/videos";
import { Practitioners } from "../practitioners/practitioners";
import { Router } from "@angular/router";
import { RouterLink } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { FormsModule, NgForm } from "@angular/forms";
import { ContactUs } from "../../contact-us/contact-us";
import { Blogs } from "../blogs/blogs";
import { Centers } from "../centers/centers";
import { Publications } from "../publications/publications";
import { VideoTestimonials } from "../video-testimonials/video-testimonials";
import { Testimonial } from "../testimonial/testimonial";
import { NgSelectModule } from "@ng-select/ng-select";
import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Auth } from '../../../services/auth-services/auth';
import { ChangeDetectorRef } from "@angular/core";
import { AboutUs } from "../../about-us/about-us";
import { HttpClient } from "@angular/common/http";
import { MemberServices } from "../../../services/member-services/member-services";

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
export class Home {
  isLoading: boolean = true;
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

  // Called when user adds a new tag (custom input)
  addCustomOption = (name: string) => {
    const newOption = {
      id: Math.max(...this.options.map((o) => o.id)) + 1,
      name,
    };
    this.options.push(newOption);
    return newOption;
  };
  data: any = null;
  authToken: string | null = null;
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  http: any;

  constructor(
    private homeServices: HomeServices,
    private router: Router,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private meta: Meta,
    private titleService: Title,
    private authService: Auth,
    private cdr: ChangeDetectorRef,
    private httpClient: HttpClient,
    private memberServices: MemberServices
  ) {
    this.homeData$ = this.homeServices.getHomeData().pipe(
      tap((data) => {
        // console.log("Home data:", data);
        // //this.router.navigate(["/about-us"]);
        // this.toastr.success("Standalone toast loaded!", "Success");
      }),
      // map((res: any) => {
      //   const data = res?.response;
      //   console.log("topheaderDatahomepage", data);

      //   if (data?.image) {
      //     data.image = `${this.baseUrl}/images/logo/${data.image}`;
      //   }

      //   return data;
      // }),
      // catchError((error) => {
      //   console.error('Error fetching data:', error);
      //   return of(null);
      // }),
      shareReplay(1)
    );




    this.route.data.subscribe(({ metaData }) => {
      const data = metaData.response;
      this.titleService.setTitle(data.meta_title || 'Default Title');

      this.meta.addTags([
        { name: 'description', content: data.meta_description },
        { name: 'keywords', content: data.meta_keywords },
        { name: 'robots', content: `${data.meta_index}, ${data.meta_follow}` },
        { property: 'og:title', content: data.og_title },
        { property: 'og:image', content: data.og_image }
      ]);
    });

    this.committee$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.committee_members || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      ),
      tap((data) => console.log("Committee members:", data))
    );

    this.videos$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.videos || []).map((video: any) => ({
          ...video,
        }))
      ),
      tap((data) => console.log("Videos:", data))
    );

    this.videosTestimonial$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.video_testimonials || []).map((video: any) => ({
          ...video,
        }))
      ),
      tap((data) => console.log("videosTestimonial:", data))
    );

    this.testimonial$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.text_testimonials || []).map((text: any) => ({
          ...text,
        }))
      ),
      tap((data) => console.log("testimonial:", data))
    );

    this.gallery$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.galleries || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      ),
      tap((data) => console.log("Gallery:", data))
    );

    this.assistants$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.assistants || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      ),
      tap((data) => console.log("assistants:", data))
    );

    this.practitioners$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.practitioners || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      ),
      tap((data) => console.log("practitioners:", data))
    );

    this.manufacturers$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.manufacturers || []).map((member: any) => ({
          ...member,
          image: `${this.baseUrl}/storage/${member.image}`,
        }))
      ),
      tap((data) => console.log("manufacturers:", data))
    );

    this.events$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.events || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      ),
      tap((data) => console.log("events:", data))
    );

    this.posts$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.posts || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      ),
      tap((data) => console.log("posts:", data))
    );

    this.publications$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.publications || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      ),
      tap((data) => console.log("publications:", data))
    );

    this.centers$ = this.homeData$.pipe(
      map((data: any) =>
        (data?.centres || []).map((item: any) => ({
          ...item,
          image: `${this.baseUrl}/storage/${item.image}`,
        }))
      ),
      tap((data) => console.log("centers:", data))
    );
    this.MemberPlans$ = this.memberServices.getMembershipPlans().pipe(
      tap((res: any) => {
        console.log("Membership Plans API Response:", res);
      }),
      map((res: any) => {
        const item = res.data || null;

        if (!item) return [];

        return [{
          ...item,
          image: item.image ? `${this.baseUrl}/storage/${item.image}` : null
        }];
      }),
      catchError((error) => {
        console.error("Error:", error);
        return of([]);
      }),
      shareReplay(1)
    );
  }

  trackById(index: number, item: any): any {
    return item.id;
  }

  submitForm(form: NgForm): void {
    if (form.valid) {
      this.homeServices.contactForm(this.contact).subscribe({
        next: (res) => {
          this.toastr.success("Your message has been sent!", "Success");
          form.resetForm();
        },
        error: (err) => {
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
  ngOnInit() {
    this.checkToken();
    // this.MemberPlans$.subscribe();
    this.router.events
      .subscribe(() => {
        this.checkToken();
      });

  }


  checkToken() {
    if (typeof window === 'undefined') return;

    setTimeout(() => {
      this.authToken = localStorage.getItem('accessToken') ?? "";
      this.cdr.markForCheck();
    });
  }
  logout() {
    this.authService.logout().subscribe({
      next: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('isUserLoggedIn');
        this.authToken = null;
        this.cdr.detectChanges();
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authToken = null;
        this.router.navigate(['/']);
      }
    });
  }
}
