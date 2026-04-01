import { HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { environment } from '../../environments/environment.development';
import { ngrokInterceptor } from './ngrok-interceptor';

describe('ngrokInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => ngrokInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add the ngrok bypass header only when enabled', () => {
    const originalFlag = environment.NGROK_SKIP_BROWSER_WARNING;
    try {
      environment.NGROK_SKIP_BROWSER_WARNING = true;

      const request = new HttpRequest('GET', '/api/test');
      let capturedRequest: HttpRequest<unknown> | undefined;

      interceptor(request, (req) => {
        capturedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      }).subscribe();

      expect(capturedRequest?.headers.get('ngrok-skip-browser-warning')).toBe('true');
    } finally {
      environment.NGROK_SKIP_BROWSER_WARNING = originalFlag;
    }
  });

  it('should not add the ngrok bypass header when disabled', () => {
    const originalFlag = environment.NGROK_SKIP_BROWSER_WARNING;
    try {
      environment.NGROK_SKIP_BROWSER_WARNING = false;

      const request = new HttpRequest('GET', '/api/test');
      let capturedRequest: HttpRequest<unknown> | undefined;

      interceptor(request, (req) => {
        capturedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      }).subscribe();

      expect(capturedRequest?.headers.has('ngrok-skip-browser-warning')).toBeFalse();
    } finally {
      environment.NGROK_SKIP_BROWSER_WARNING = originalFlag;
    }
  });
});
