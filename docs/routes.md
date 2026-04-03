# IECPA Frontend Routes

## Route Protection Rules

- Public content routes are open unless a resolver or guard is attached.
- `authenticateGuard` protects login and registration routes from logged-in users.
- `authenticateGuard` protects the dashboard routes from anonymous users.
- `authenticateGuard` now also treats stale auth state as unauthenticated when the access token is missing.
- `MetaResolver` is attached to selected public routes to preload SEO metadata.

## Route Table

| Route | Component | Guard | Resolver | Purpose |
| --- | --- | --- | --- | --- |
| `/` | `Home` | None | `MetaResolver` | Public homepage and content hub |
| `/home` | `Home` | None | `MetaResolver` | Home alias |
| `/about-us` | `AboutUs` | None | None | About page |
| `/our-team` | `OurTeam` | None | None | Team page |
| `/contact-us` | `ContactUs` | None | None | Contact form and contact details |
| `/blogs` | `Blogs` | None | None | Blog listing |
| `/blog-detail` | `BlogDetail` | None | None | Blog detail page |
| `/publications` | `Publications` | None | None | Publication listing |
| `/events` | `Events` | None | None | Event listing |
| `/event-detail` | `EventDetail` | None | None | Event detail page |
| `/video-gallery` | `VideoGallery` | None | None | Video gallery |
| `/image-gallery` | `ImageGallery` | None | None | Image gallery |
| `/testimonials` | `Testimonials` | None | None | Text testimonials |
| `/video-testimonials` | `VideoTestimonials` | None | None | Video testimonials |
| `/expert-interview-video` | `ExpertInterview` | None | None | Expert interview media |
| `/patient-success-article` | `SuccessArticle` | None | None | Patient success stories |
| `/media-coverage-video` | `MediaCoverage` | None | None | Media coverage media |
| `/centers` | `Centers` | None | `MetaResolver` | Center listing |
| `/center-detail` | `CenterDetail` | None | None | Center detail page |
| `/assistants` | `Assistants` | None | None | Assistant listing |
| `/assistant-detail` | `AssistantDetail` | None | None | Assistant detail page |
| `/committee-members` | `CommitteeMembers` | None | `MetaResolver` | Committee listing |
| `/committee-member-detail` | `CommitteeMemberDetail` | None | None | Committee detail page |
| `/manufacturers` | `Manufacturers` | None | None | Manufacturer listing |
| `/manufacturer-detail` | `ManufacturerDetail` | None | None | Manufacturer detail page |
| `/practitioners` | `Practitioners` | None | None | Practitioner listing |
| `/practitioner-detail` | `PractitionerDetail` | None | None | Practitioner detail page |
| `/login` | `LoginComponent` | `authenticateGuard` | None | Member login |
| `/logout` | `Logout` | None | None | Logout flow |
| `/register-practitioner` | `RegisterPractitionerComponent` | `authenticateGuard` | None | Practitioner registration |
| `/register-assistant` | `RegisterAssistant` | `authenticateGuard` | None | Assistant registration |
| `/register-manufacturer` | `RegisterManufacture` | `authenticateGuard` | None | Manufacturer registration |
| `/forgot-password` | `ForgotPassword` | `authenticateGuard` | None | Password recovery |
| `/reset-password` | `ResetPassword` | `authenticateGuard` | None | Password reset |
| `/thank-you` | `ThankYou` | `authenticateGuard` | None | Registration/payment confirmation |
| `/dashboard` | `SidebarLayout` + `ProfileDetail` | `authenticateGuard` | None | Dashboard shell and profile home |
| `/dashboard/centers` | `SidebarLayout` + `CenterDetailComponent` | `authenticateGuard` | None | Dashboard center detail |
| `/dashboard/change-password` | `SidebarLayout` + `ChangePassword` | `authenticateGuard` | None | Change password |
| `/dashboard/payment` | `SidebarLayout` + `Payment` | `authenticateGuard` | None | Payment page |
| `/dashboard/payment-history` | `SidebarLayout` + `PaymentHistory` | `authenticateGuard` | None | Payment history |
| `**` | `PageNotFound` | None | None | Fallback route |

## SSR Routes

- `/`
- `/committee-members`
- `/centers`
- `/blogs`

## Routing Notes

- The root route uses `Layout`.
- The dashboard route uses `SidebarLayout`.
- Route components are loaded with `loadComponent(...)`, so the route table is also the lazy-loading map for the app.
- Selected public routes use `MetaResolver` for SEO metadata.
- `authenticateGuard` relies on browser storage, so guard behavior must stay browser-safe.
- Session-expiry handling lives in the HTTP interceptor, which clears auth state and redirects to `/login` on 401/403 responses.
- The public header navigation uses `routerLinkActive` to highlight the current route.
- Top-level dropdown parents use `routerLinkActive` with non-exact matching so the parent stays highlighted when any child route is active.
- Dropdown child items use a high-contrast active style so the selected item does not blend into the menu background.
