import { Routes } from "@angular/router";
import { authenticateGuard } from "./guard/authenticate-guard";
import { MetaResolver } from "./resolvers/meta-resolver";

const load = <T>(importer: () => Promise<T>) => importer;

export const routes: Routes = [
  {
    path: "",
    loadComponent: load(() =>
      import("./components/layout-web/layout/layout").then((m) => m.Layout)
    ),
    children: [
      {
        path: "",
        loadComponent: load(() =>
          import("./components/homepage/home/home").then((m) => m.Home)
        ),
        resolve: { metaData: MetaResolver },
      },
      {
        path: "home",
        loadComponent: load(() =>
          import("./components/homepage/home/home").then((m) => m.Home)
        ),
        resolve: { metaData: MetaResolver },
      },
      {
        path: "our-team",
        loadComponent: load(() =>
          import("./components/our-team/our-team").then((m) => m.OurTeam)
        ),
      },
      {
        path: "about-us",
        loadComponent: load(() =>
          import("./components/about-us/about-us").then((m) => m.AboutUs)
        ),
      },
      {
        path: "contact-us",
        loadComponent: load(() =>
          import("./components/contact-us/contact-us").then((m) => m.ContactUs)
        ),
      },
      {
        path: "blogs",
        loadComponent: load(() =>
          import("./components/blogs/blogs").then((m) => m.Blogs)
        ),
      },
      {
        path: "blog-detail",
        loadComponent: load(() =>
          import("./components/blog-detail/blog-detail").then(
            (m) => m.BlogDetail
          )
        ),
      },
      {
        path: "publications",
        loadComponent: load(() =>
          import("./components/publications/publications").then(
            (m) => m.Publications
          )
        ),
      },
      {
        path: "centers",
        loadComponent: load(() =>
          import("./components/centers/centers").then((m) => m.Centers)
        ),
        resolve: { metaData: MetaResolver },
      },
      {
        path: "center-detail",
        loadComponent: load(() =>
          import("./components/center-detail/center-detail").then(
            (m) => m.CenterDetail
          )
        ),
      },
      {
        path: "practitioners",
        loadComponent: load(() =>
          import("./components/practitioners/practitioners").then(
            (m) => m.Practitioners
          )
        ),
      },
      {
        path: "practitioner-detail",
        loadComponent: load(() =>
          import("./components/practitioner-detail/practitioner-detail").then(
            (m) => m.PractitionerDetail
          )
        ),
      },
      {
        path: "assistants",
        loadComponent: load(() =>
          import("./components/assistants/assistants").then((m) => m.Assistants)
        ),
      },
      {
        path: "assistant-detail",
        loadComponent: load(() =>
          import("./components/assistant-detail/assistant-detail").then(
            (m) => m.AssistantDetail
          )
        ),
      },
      {
        path: "manufacturers",
        loadComponent: load(() =>
          import("./components/manufacturers/manufacturers").then(
            (m) => m.Manufacturers
          )
        ),
      },
      {
        path: "manufacturer-detail",
        loadComponent: load(() =>
          import("./components/manufacturer-detail/manufacturer-detail").then(
            (m) => m.ManufacturerDetail
          )
        ),
      },
      {
        path: "committee-members",
        loadComponent: load(() =>
          import("./components/committee-members/committee-members").then(
            (m) => m.CommitteeMembers
          )
        ),
        resolve: { metaData: MetaResolver },
      },
      {
        path: "committee-member-detail",
        loadComponent: load(() =>
          import(
            "./components/committee-member-detail/committee-member-detail"
          ).then((m) => m.CommitteeMemberDetail)
        ),
      },
      {
        path: "events",
        loadComponent: load(() =>
          import("./components/events/events").then((m) => m.Events)
        ),
      },
      {
        path: "event-detail",
        loadComponent: load(() =>
          import("./components/event-detail/event-detail").then(
            (m) => m.EventDetail
          )
        ),
      },
      {
        path: "testimonials",
        loadComponent: load(() =>
          import("./components/testimonials/testimonials").then(
            (m) => m.Testimonials
          )
        ),
      },
      {
        path: "video-testimonials",
        loadComponent: load(() =>
          import("./components/video-testimonials/video-testimonials").then(
            (m) => m.VideoTestimonials
          )
        ),
      },
      {
        path: "video-gallery",
        loadComponent: load(() =>
          import("./components/video-gallery/video-gallery").then(
            (m) => m.VideoGallery
          )
        ),
      },
      {
        path: "image-gallery",
        loadComponent: load(() =>
          import("./components/image-gallery/image-gallery").then(
            (m) => m.ImageGallery
          )
        ),
      },
      {
        path: "expert-interview-video",
        loadComponent: load(() =>
          import("./components/expert-interview/expert-interview").then(
            (m) => m.ExpertInterview
          )
        ),
      },
      {
        path: "patient-success-article",
        loadComponent: load(() =>
          import("./components/success-article/success-article").then(
            (m) => m.SuccessArticle
          )
        ),
      },
      {
        path: "media-coverage-video",
        loadComponent: load(() =>
          import("./components/media-coverage/media-coverage").then(
            (m) => m.MediaCoverage
          )
        ),
      },
      {
        path: "login",
        loadComponent: load(() =>
          import("./components/auth/login/login").then((m) => m.LoginComponent)
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "logout",
        loadComponent: load(() =>
          import("./components/auth/logout/logout").then((m) => m.Logout)
        ),
      },
      {
        path: "register-practitioner",
        loadComponent: load(() =>
          import("./components/auth/register-practitioner/register-practitioner").then(
            (m) => m.RegisterPractitionerComponent
          )
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "register-assistant",
        loadComponent: load(() =>
          import("./components/auth/register-assistant/register-assistant").then(
            (m) => m.RegisterAssistant
          )
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "register-manufacturer",
        loadComponent: load(() =>
          import("./components/auth/register-manufacture/register-manufacture").then(
            (m) => m.RegisterManufacture
          )
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "forgot-password",
        loadComponent: load(() =>
          import("./components/auth/forgot-password/forgot-password").then(
            (m) => m.ForgotPassword
          )
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "reset-password",
        loadComponent: load(() =>
          import("./components/auth/reset-password/reset-password").then(
            (m) => m.ResetPassword
          )
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: "membership-and-payment-policy",
        loadComponent: load(() =>
          import("./components/payment-policy/payment-policy").then(
            (m) => m.PaymentPolicy
          )
        ),
      },
      {
        path: "terms-and-conditions",
        loadComponent: load(() =>
          import("./components/terms-conditions/terms-conditions").then(
            (m) => m.TermsConditions
          )
        ),
      },
      {
        path: "thank-you",
        loadComponent: load(() =>
          import("./components/thank-you/thank-you").then((m) => m.ThankYou)
        ),
        canActivate: [authenticateGuard],
      },
      {
        path: 'verify-email',
        loadComponent: load(() =>
          import('./components/auth/verify-email/verify-email').then((m) => m.VerifyEmail)
        ),
      },
      {
        path: "dashboard",
        loadComponent: load(() =>
          import("./components/dashboard/sidebar-layout/sidebar-layout").then(
            (m) => m.SidebarLayout
          )
        ),
        canActivate: [authenticateGuard],
        children: [
          {
            path: "",
            loadComponent: load(() =>
              import("./components/dashboard/profile-detail/profile-detail").then(
                (m) => m.ProfileDetail
              )
            ),
          },
          {
            path: "centers",
            loadComponent: load(() =>
              import("./components/dashboard/center-detail/center-detail").then(
                (m) => m.CenterDetailComponent
              )
            ),
          },
          {
            path: "change-password",
            loadComponent: load(() =>
              import("./components/dashboard/change-password/change-password").then(
                (m) => m.ChangePassword
              )
            ),
          },
          {
            path: "payment",
            loadComponent: load(() =>
              import("./components/dashboard/payment/payment").then(
                (m) => m.Payment
              )
            ),
          },
          {
            path: "payment-history",
            loadComponent: load(() =>
              import("./components/dashboard/payment-history/payment-history").then(
                (m) => m.PaymentHistory
              )
            ),
          },
        ],
      },
      {
        path: "**",
        loadComponent: load(() =>
          import("./components/page-not-found/page-not-found").then(
            (m) => m.PageNotFound
          )
        ),
      },
    ],
  },
];
