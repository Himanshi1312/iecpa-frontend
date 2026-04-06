import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MemberServices {

  constructor(private http: HttpClient) { }
  private buildPagedListUrl(path: string, page: number = 1, search: string = '', additionalParams?: Record<string, any>): string {
    const query = new URLSearchParams({ page: String(page) });

    if (search.trim()) {
      query.set('search', search.trim());
    }

    if (additionalParams) {
      Object.keys(additionalParams).forEach(key => {
        if (additionalParams[key] !== undefined && additionalParams[key] !== null && additionalParams[key] !== '') {
          query.set(key, String(additionalParams[key]));
        }
      });
    }

    return `${environment.BACKEND_API_BASE_URL}${path}?${query.toString()}`;
  }

  getAssistentsData(page: number = 1, search: string = '', filters?: Record<string, any>) {
    return this.http.get(this.buildPagedListUrl('/api/assistants/list', page, search, filters), {
      withCredentials: false
    });
  }
  getPractitionersData(page: number = 1, search: string = '', filters?: Record<string, any>) {
    return this.http.get(this.buildPagedListUrl('/api/practitioners/list', page, search, filters), {
      withCredentials: false
    });
  }
  getManufacturersData(page: number = 1, search: string = '', filters?: Record<string, any>) {
    return this.http.get(this.buildPagedListUrl('/api/manufacturers/list', page, search, filters), {
      withCredentials: false
    });
  }
  getCommitteeMembersData(page: number = 1, search: string = '', filters?: Record<string, any>) {
    return this.http.get(this.buildPagedListUrl('/api/committeeMembers/list', page, search, filters), {
      withCredentials: false
    });
  }
  getMembershipPlans() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/member-plan-fee`, {
      withCredentials: false
    });
  }
  getBlogsData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/posts/list', page, search), {
      withCredentials: false
    });
  }
  getCentersData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/centres/list', page, search), {
      withCredentials: false
    });
  }
  getUpcomingEventsData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/events/upcoming/list', page, search), {
      withCredentials: false
    });
  }
  getPastEventsData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/events/past/list', page, search), {
      withCredentials: false
    });
  }
  getTestimonialsData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/text-testimonials/list', page, search), {
      withCredentials: false
    });
  }
  getVideoTestimonialData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/video-testimonials/list', page, search), {
      withCredentials: false
    });
  }
  getVideoGalleryData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/gallery/video', page, search), {
      withCredentials: false
    });
  }
  getImageGalleryData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/gallery/image', page, search), {
      withCredentials: false
    });
  }
  getBlogDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/post/${id}`, {
      withCredentials: false
    });
  }
  getCenterDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/centre/${id}`, {
      withCredentials: false
    });
  }
  getPractitionerDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/practitioner/${id}`, {
      withCredentials: false
    });
  }
  getManufactureDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/manufacturer/${id}`, {
      withCredentials: false
    });
  }
  getAssistantDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/assistant/${id}`, {
      withCredentials: false
    });
  }
  getCommitteeMemberDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/committeeMember/${id}`, {
      withCredentials: false
    });
  }
  getEventDetail(id: string | number) {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/get/event/${id}`, {
      withCredentials: false
    });
  }
  getPublicationsData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/publications/list', page, search), {
      withCredentials: false
    });
  }
  getHealerDetail(slug: string) {
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/healer/details`, { slug: slug, timezone: "asia/kolkata" });
  }
  getExpertInterviewData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/media-contents/expert-interview-video', page, search), {
      withCredentials: false
    });
  }
  getSuccessArticleData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/media-contents/patient-success-article', page, search), {
      withCredentials: false
    });
  }
  getMediaCoverageData(page: number = 1, search: string = '') {
    return this.http.get(this.buildPagedListUrl('/api/media-contents/media-coverage-video', page, search), {
      withCredentials: false
    });
  }
}
