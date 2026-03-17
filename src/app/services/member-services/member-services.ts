import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class MemberServices {

  constructor(private http: HttpClient) { }
  getAssistentsData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/assistants/list?page=${page}&search=${search}`, {
      withCredentials: false
    });
  }
  getPractitionersData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/practitioners/list?page=${page}&search=${search}`, {
      withCredentials: false
    });
  }
  getManufacturersData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/manufacturers/list?page=${page}&search=${search}`, {
      withCredentials: false
    });
  }
  getCommitteeMembersData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/committeeMembers/list?page=${page}&search=${search}`, {
      withCredentials: false
    });
  }
  getMembershipPlans() {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/member-plan-fee`, {
      withCredentials: false
    });
  }
  getBlogsData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/posts/list?page=${page}`, {
      withCredentials: false
    });
  }
  getCentersData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/centres/list?page=${page}`, {
      withCredentials: false
    });
  }
  getUpcomingEventsData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/events/upcoming/list?page=${page}`, {
      withCredentials: false
    });
  }
  getPastEventsData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/events/past/list?page=${page}`, {
      withCredentials: false
    });
  }
  getTestimonialsData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/text-testimonials/list?page=${page}`, {
      withCredentials: false
    });
  }
  getVideoTestimonialData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/video-testimonials/list?page=${page}`, {
      withCredentials: false
    });
  }
  getVideoGalleryData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/gallery/video?page=${page}`, {
      withCredentials: false
    });
  }
  getImageGalleryData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/gallery/image?page=${page}`, {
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
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/publications/list?page=${page}`, {
      withCredentials: false
    });
  }
  getHealerDetail(slug: string) {
    return this.http.post(`${environment.BACKEND_API_BASE_URL}/api/healer/details`, { slug: slug, timezone: "asia/kolkata" });
  }
  getExpertInterviewData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/media-contents/expert-interview-video?page=${page}`, {
      withCredentials: false
    });
  }
  getSuccessArticleData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/media-contents/patient-success-article?page=${page}`, {
      withCredentials: false
    });
  }
  getMediaCoverageData(page: number = 1, search: string = '') {
    return this.http.get(`${environment.BACKEND_API_BASE_URL}/api/media-contents/media-coverage-video?page=${page}`, {
      withCredentials: false
    });
  }
}
