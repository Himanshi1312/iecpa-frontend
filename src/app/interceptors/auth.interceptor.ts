import { HttpInterceptorFn } from '@angular/common/http';
import { CryptoUtils } from '../shared/utils/crypto.utils';

const PROTECTED_URLS = [
  '/member-profile',
  '/member-profile-update',
  '/bankDetails',
  '/change-password',
  '/member-centre',
  '/member/payment/history',
  '/membership',
  '/paypal/order',
  '/paypal/capture',
  '/thankyou',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = CryptoUtils.getToken();
  const isProtected = PROTECTED_URLS.some(url => req.url.includes(url));

  if (!token || !isProtected) {
    return next(req);
  }

  return next(req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`)
  }));
};