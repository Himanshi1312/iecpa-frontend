import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HomeServices {
  getHeaderData() {
    throw new Error('Method not implemented.');
  }
  private countriesCache: any[] = [];
  constructor(private http:HttpClient) { }
  getHomeData() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/home`, {
      withCredentials: false
    });
  }
  getSettings(): Observable<any> {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/setting`, {
    });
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
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/contact-store`, {...form});
  }
  getHealerDetail(slug: string) {
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/healer/details`, { slug: slug, timezone: "asia/kolkata" });
  }
}