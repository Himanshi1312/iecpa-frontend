# IECPA Frontend Flows

## Purpose

This file describes the main user journeys and how the scope PDF maps to the current frontend.

## Homepage Flow

1. User opens `/` or `/home`.
1. `Layout` renders the shared public shell.
1. `Home` loads backend-driven collections for committees, assistants, manufacturers, events, blogs, centers, publications, testimonials, and galleries.
1. The page shows a hero area, category shortcuts, membership cards, content sections, and a reusable partner-logo slider near the lower marketing sections.
1. The homepage also embeds the contact form entry point.

## Browse Flow

1. User navigates to content pages like about, team, blogs, publications, events, testimonials, gallery, media coverage, and interviews.
1. User explores member directories such as centers, committee members, practitioners, assistants, and manufacturers.
1. Detail pages open from the selected item.
1. Some detail experiences may use access control logic when active membership is required.
1. Practitioner, assistant, manufacturer, and committee-member detail pages now use a shared tabbed profile-detail layout instead of repeating bespoke markup in each screen.
1. Detail pages for practitioners, assistants, and manufacturers now honor `Number(paymentStatus) === 1` plus active status through the shared detail guard.
1. Practitioner, assistant, and manufacturer cards now use `Number(paymentStatus) === 1` plus active status to decide whether the detail action is available.
1. The centers directory supports debounced search, pagination, and backend image URL normalization before rendering.
1. Only centers with an allowed profile status expose the detail action; locked entries remain visible but non-clickable.
1. Practitioners, Assistants, Manufacturers, and Committee Member directories support active/inactive combined with localized 'Country' search dropdowns.
1. Profile details process 'country', 'state' and 'city' names from eager-loaded relationships instead of parsing direct raw DB primary integer IDs.

## Authentication Flow

1. User opens `/login`, `/register-*`, `/forgot-password`, or `/reset-password`.
1. `authenticateGuard` checks for a secure `authToken` via `CryptoUtils`.
1. Logged-out users can reach auth pages.
1. Logged-in users are redirected away from auth pages.
1. Successful login validates credentials, stores an **AES-encrypted Bearer Token** and user data in `localStorage`, and routes the user to `/dashboard`.
1. Auth-facing forms surface backend validation messages through a shared API error formatter.
1. If an API call returns `401` or `419` (Unauthorized), the `errorInterceptor` synchronously clears the encrypted session state, shows a "Session Expired" toast, and redirects the user to `/login`.

## Registration Flow

1. User selects practitioner, assistant, or manufacturer registration.
1. The selected route opens the member-specific registration form.
1. The frontend validates the form and submits it to the backend API.
1. Validation and backend field errors are shown through the shared API error utility.
1. Upon success, the `Auth` service triggers a **Reactive Success Modal** (`showFirstLoginModal$`).
1. The `Footer` component detects the signal and displays a context-aware modal:
    - On the **Login** page: Shows registration thank-you and email confirmation instructions.
    - On the **Dashboard/Profile** page: Shows membership activation and payment instructions.
1. The modal state and `iecpaUserFirstLogin` flag are cleared only after the user interacts with the modal.

## Contact Flow

1. User opens `/contact-us` or submits from the homepage contact entry.
1. The contact form uses `ngx-intl-tel-input` for the mobile field.
1. The frontend submits the raw phone number separately from the selected dial code using the `country_code` payload field.
1. Successful submission resets the form and phone input state.

## Payment Flow

1. User opens `/dashboard/payment`.
1. The page loads membership data and queries `/api/paypal/health` to confirm payment configuration state.
1. If payments are globally disabled, or config parameters are missing, PayPal SDK script execution is safely halted and warning alerts reflect the downtime cleanly.
1. The payable amount depends on the member role.
1. PayPal is initialized only when the view becomes ready, payments are enabled, and configuration is complete.
1. Receipt upload is available when manual verification is part of the flow.
1. Membership status and validity are checked before showing active state.
1. Manual payment paths are completed by admin-side verification.

## Dashboard Flow

1. Logged-in user opens `/dashboard`.
1. `SidebarLayout` renders the dashboard shell and navigation.
1. The default child route shows profile details.
1. Additional child routes expose center detail, password change, payment, and payment history.
1. Logout returns the user to the public flow.
1. Profile and center detail screens keep phone number, dial code, and country meta separate so the selected flag can be restored from backend data.

## Screen Flow Summary

- Homepage is the main content hub.
- Registration starts from the public site and ends in payment.
- Payment activates membership when successful.
- Dashboard is the authenticated member area.
- Contact submissions should preserve separate phone-number and dial-code handling.
- Profile and center phone inputs should be updated with backend `*_country_code_meta` payloads when the flag must reflect the saved country.
- Practitioner, assistant, and manufacturer profile gating should use `Number(paymentStatus) === 1` instead of inferring payment from the `payments` array.
- Centers should preserve their search and pagination behavior when extending the listing UI.
- Session expiry should always end in a fresh login state, not a stale dashboard shell.

## Document-to-Code Mapping

| Scope area | Frontend mapping | Status |
| --- | --- | --- |
| Home page and sections | `Layout` + `Home` + homepage subcomponents | Implemented |
| About / team / leadership | `AboutUs`, `OurTeam`, `CommitteeMembers` | Implemented |
| Member directories | `Practitioners`, `Assistants`, `Manufacturers`, `Centers` | Implemented |
| Events, blogs, publications, galleries, media | Corresponding public components | Implemented |
| Contact form | `ContactUs` + `HomeServices.contactForm()` | Implemented |
| Login / forgot / reset / register | Auth components + `authenticateGuard` | Implemented |
| Payment and PayPal flow | `Payment` | Implemented |
| Dashboard pages | `SidebarLayout` + dashboard child routes | Implemented |
| FAQ | No dedicated route found | Not present |
| Admin panel / mail templates / import tools | Backend/admin scope | Not part of this repo |

## Gap Notes

- FAQ exists in the scope PDF but has no dedicated frontend route.
- Admin workflows are not implemented in this frontend repo.
- Search/filter behavior for directory pages should be verified per component before extending.
