import { Routes } from '@angular/router';
import { Layout } from './components/layout-web/layout/layout';
import { Home } from './components/homepage/home/home';
import { PageNotFound } from './components/page-not-found/page-not-found';
import { OurTeam } from './components/our-team/our-team';
import { VideoGallery } from './components/video-gallery/video-gallery';
import { AboutUs } from './components/about-us/about-us';
import { ContactUs } from './components/contact-us/contact-us';
import { AssistantsListing } from './components/assistants-listing/assistants-listing';
import { CommitteeMembers } from './components/committee-members/committee-members';
import { Manufacturers } from './components/manufacturers/manufacturers';
import { Practitioners } from './components/practitioners/practitioners';
import { Blogs } from './components/blogs/blogs';
import { BlogDetail } from './components/blog-detail/blog-detail';
import { Publications } from './components/publications/publications';
import { Centers } from './components/centers/centers';
import { PractitionerDetail } from './components/practitioner-detail/practitioner-detail';
import { CommitteeMemberDetail } from './components/committee-member-detail/committee-member-detail';
import { ManufactureDetail } from './components/manufacture-detail/manufacture-detail';
import { AssistantDetail } from './components/assistant-detail/assistant-detail';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: Home },
      { path: 'our-team', component: OurTeam },
      { path: 'video-gallery', component: VideoGallery },
      { path: 'about-us', component: AboutUs },
      { path: 'blogs', component: Blogs },
      { path: 'centers', component: Centers },
      { path: 'publications', component: Publications },
      { path: 'blog-detail', component: BlogDetail },
      { path: 'practitioner-detail', component: PractitionerDetail },
      { path: 'committee-member-detail', component: CommitteeMemberDetail },
      { path: 'manufacture-detail', component: ManufactureDetail },
      { path: 'assistant-detail', component: AssistantDetail },
      { path: 'contact-us', component: ContactUs },
      { path: 'assistants', component: AssistantsListing },
      { path: 'committee-members', component: CommitteeMembers },
      { path: 'manufacturers', component: Manufacturers },
      { path: 'practitioners', component: Practitioners },
      { path: '**', component: PageNotFound },
      // { path: 'doctors', component: DoctorListComponent },
      // { path: 'complex-form', component: ComplexFormComponent },
      // { path: 'doctors/detail/:slug', component: DoctorDetailComponent },
      // {
      //   path: 'login',
      //   component: LoginComponent,
      //   canActivate: [authenticateGuard],
      // },
      // { path: 'logout', component: LogoutComponent },
      // { path: 'forgot-password', component: ForgotPasswordComponent },
      // { path: 'reset-password', component: ResetPasswordComponent },
      // { path: ' ', redirectTo: '/login', pathMatch: 'full' },
    ],
  },
];
