import { HttpInterceptorFn } from '@angular/common/http';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return (match ? decodeURIComponent(match[3]) : null);
}

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  let headers = req.headers;
  
  const xsrfToken = getCookie('XSRF-TOKEN');
  if (xsrfToken) {
    headers = headers.set('X-XSRF-TOKEN', xsrfToken);
  }

  const credentialsReq = req.clone({
    withCredentials: true,
    headers: headers
  });
  
  return next(credentialsReq);
};
