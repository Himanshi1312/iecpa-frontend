import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { environment } from "../../../environments/environment";
import { HomeServices } from "../home-services/home-services";

@Injectable({ providedIn: "root" })
export class Meta {
  private readonly metaEndpointBySlug: Record<string, string> = {
    blogs: "/api/meta/contact-us",
    centers: "/api/meta/about-us",
  };

  constructor(
    private http: HttpClient,
    private homeServices: HomeServices
  ) { }

  getMetaSettings(slug: string): Observable<any> {
    if (slug === "" || slug === "home") {
      return this.wrapMetaRequest(this.homeServices.getSettings(), slug);
    }

    if (!(slug in this.metaEndpointBySlug)) {
      return of(null);
    }

    const endpoint = this.metaEndpointBySlug[slug];

    return this.wrapMetaRequest(
      this.http.get<any>(`${environment.BACKEND_API_BASE_URL}${endpoint}`),
      slug
    );
  }

  private wrapMetaRequest(request$: Observable<any>, slug: string): Observable<any> {
    return request$.pipe(
      catchError((error) => {
        console.error(`Error fetching meta settings for slug: ${slug}`, error);
        return of(null);
      })
    );
  }
}
