import { Routes } from "@angular/router";
import { Layout } from "./components/layout-web/layout/layout";
import { Home } from "./components/homepage/home/home";
import { PageNotFound } from "./components/page-not-found/page-not-found";
import { OurTeam } from "./components/our-team/our-team";
import { VideoGallery } from "./components/video-gallery/video-gallery";
import { AboutUs } from "./components/about-us/about-us";
import { ContactUs } from "./components/contact-us/contact-us";
import { Assistants } from "./components/assistants/assistants";
import { CommitteeMembers } from "./components/committee-members/committee-members";
import { Manufacturers } from "./components/manufacturers/manufacturers";
import { Practitioners } from "./components/practitioners/practitioners";
import { Blogs } from "./components/blogs/blogs";
import { BlogDetail } from "./components/blog-detail/blog-detail";
import { Publications } from "./components/publications/publications";
import { Centers } from "./components/centers/centers";
import { PractitionerDetail } from "./components/practitioner-detail/practitioner-detail";
import { CommitteeMemberDetail } from "./components/committee-member-detail/committee-member-detail";
import { ManufacturerDetail } from "./components/manufacturer-detail/manufacturer-detail";
import { AssistantDetail } from "./components/assistant-detail/assistant-detail";
import { CenterDetail } from "./components/center-detail/center-detail";
import { Events } from "./components/events/events";
import { EventDetail } from "./components/event-detail/event-detail";
import { Testimonials } from "./components/testimonials/testimonials";
import { VideoTestimonials } from "./components/video-testimonials/video-testimonials";
import { ImageGallery } from "./components/image-gallery/image-gallery";
import { ForgotPassword } from "./components/auth/forgot-password/forgot-password";
import { ResetPassword } from "./components/auth/reset-password/reset-password";
import { ExpertInterview } from "./components/expert-interview/expert-interview";
import { SuccessArticle } from "./components/success-article/success-article";
import { MediaCoverage } from "./components/media-coverage/media-coverage";
import { RegisterPractitionerComponent } from "./components/auth/register-practitioner/register-practitioner";
import { RegisterAssistant } from "./components/auth/register-assistant/register-assistant";
import { RegisterManufacture } from "./components/auth/register-manufacture/register-manufacture";
import { LoginComponent } from "./components/auth/login/login";
import { Logout } from "./components/auth/logout/logout";
import { ProfileDetail } from "./components/dashboard/profile-detail/profile-detail";
import { CenterDetailComponent } from "./components/dashboard/center-detail/center-detail";
import { ChangePassword } from "./components/dashboard/change-password/change-password";
import { SidebarLayout } from "./components/dashboard/sidebar-layout/sidebar-layout";
import { authenticateGuard } from "./guard/authenticate-guard";
import { Payment } from "./components/dashboard/payment/payment";
import { ThankYou } from "./components/thank-you/thank-you";
import { PaymentHistory } from "./components/dashboard/payment-history/payment-history";
import { MetaResolver } from "./resolvers/meta-resolver";

export const routes: Routes = [
  {
    path: "",
    component: Layout,
    children: [
      { path: "", component: Home, resolve: { metaData: MetaResolver } },
      { path: "home", component: Home, resolve: { metaData: MetaResolver } },
      { path: "our-team", component: OurTeam },
      { path: "video-gallery", component: VideoGallery },
      { path: "image-gallery", component: ImageGallery },
      { path: "about-us", component: AboutUs },
      { path: "blogs", component: Blogs },
      {
        path: "login",
        component: LoginComponent,
        canActivate: [authenticateGuard],
      },
      { path: "logout", component: Logout },
      {
        path: "centers",
        component: Centers,
        resolve: { metaData: MetaResolver },
      },
      { path: "publications", component: Publications },
      { path: "blog-detail", component: BlogDetail },
      { path: "practitioner-detail", component: PractitionerDetail },
      {
        path: "committee-member-detail",
        component: CommitteeMemberDetail,
      },
      { path: "manufacturer-detail", component: ManufacturerDetail },
      { path: "assistant-detail", component: AssistantDetail },
      { path: "events", component: Events },
      { path: "event-detail", component: EventDetail },
      { path: "center-detail", component: CenterDetail },
      { path: "testimonials", component: Testimonials },
      { path: "video-testimonials", component: VideoTestimonials },
      { path: "contact-us", component: ContactUs },
      { path: "assistants", component: Assistants },
      {
        path: "committee-members",
        component: CommitteeMembers,
        resolve: { metaData: MetaResolver },
      },
      { path: "manufacturers", component: Manufacturers },
      { path: "practitioners", component: Practitioners },

      {
        path: "register-practitioner",
        component: RegisterPractitionerComponent,
        canActivate: [authenticateGuard],
      },
      {
        path: "register-assistant",
        component: RegisterAssistant,
        canActivate: [authenticateGuard],
      },
      {
        path: "register-manufacturer",
        component: RegisterManufacture,
        canActivate: [authenticateGuard],
      },

      {
        path: "reset-password",
        component: ResetPassword,
        canActivate: [authenticateGuard],
      },
      {
        path: "forgot-password",
        component: ForgotPassword,
        canActivate: [authenticateGuard],
      },
      {
        path: "thank-you",
        component: ThankYou,
        canActivate: [authenticateGuard],
      },
      { path: "expert-interview-video", component: ExpertInterview },
      { path: "patient-success-article", component: SuccessArticle },
      { path: "media-coverage-video", component: MediaCoverage },

      {
        path: "dashboard",
        component: SidebarLayout,
        canActivate: [authenticateGuard],
        children: [
          { path: "", component: ProfileDetail },
          { path: "centers", component: CenterDetailComponent },
          { path: "change-password", component: ChangePassword },
          { path: "payment", component: Payment },
          { path: "payment-history", component: PaymentHistory },
        ],
      },

      { path: "**", component: PageNotFound },
    ],
  },
];
