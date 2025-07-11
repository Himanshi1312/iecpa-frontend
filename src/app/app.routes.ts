import { Routes } from '@angular/router';
import { Layout } from './components/layout/layout';
import { Home } from './components/home/home';
import { PageNotFound } from './components/page-not-found/page-not-found';
import { OurTeam } from './components/our-team/our-team';
import { VideoGallery } from './video-gallery/video-gallery';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: Home },
      { path: 'our-team', component: OurTeam },
      { path: 'video-gallery', component: VideoGallery },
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
