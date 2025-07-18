import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class HomeServices {
  constructor(private http:HttpClient) { }
  getHomeData() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/home`, {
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