import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Server
  },
  {
    path: 'committee-members',
    renderMode: RenderMode.Server
  },
  {
    path: 'centers',
    renderMode: RenderMode.Server
  },
  {
    path: 'blogs',
    renderMode: RenderMode.Server
  },
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
