import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { SKIP_GLOBAL_LOADER } from '../../interceptors/loader-interceptor';

@Injectable({
  providedIn: 'root'
})
export class HomeServices {
  private settings$?: Observable<any>;
  constructor(private http: HttpClient) { }
  getHomeData() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/home`, {
      withCredentials: false
    });
  }
  getSettings(): Observable<any> {
    if (!this.settings$) {
      this.settings$ = this.http.get(`${environment.BACKEND_API_BASE_URL}/api/setting`, {
        context: new HttpContext().set(SKIP_GLOBAL_LOADER, true),
      }).pipe(
        shareReplay(1)
      );
    }

    return this.settings$;
  }
  getCountryData() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/countries`, {
      withCredentials: false
    });
  }
  getStateData(countryId?: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/states?country_id=${countryId}`, {
      withCredentials: false
    });
  }
  getCityData(stateId?: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/cities?state_id=${stateId}`, {
      withCredentials: false
    });
  }
  contactForm(form: any) {
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/contact-store`, { ...form });
  }
  getHealerDetail(slug: string) {
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/healer/details`, { slug: slug, timezone: "asia/kolkata" });
  }
}
