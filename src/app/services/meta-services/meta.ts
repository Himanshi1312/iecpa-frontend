import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { catchError, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment";
import { HomeServices } from "../home-services/home-services";

@Injectable({ providedIn: "root" })
export class Meta {
  private apiUrl = `${environment.BACKEND_API_BASE_URL}/api/setting`;

  constructor(
    private http: HttpClient,
    private homeServices: HomeServices
  ) { }

  getMetaSettings(slug: string): Observable<any> {
    let request$: Observable<any>;
    console.log("slug", slug)
    if (slug === "home") {
      request$ = this.homeServices.getSettings();
    } else if (slug === "centers") {
      request$ = this.http.get<any>(`${environment.BACKEND_API_BASE_URL}/api/about-us`);
    } else if (slug === "committee-members") {
      request$ = this.http.get<any>(`${environment.BACKEND_API_BASE_URL}/api/about-us`);
    } else if (slug === "blogs") {
      request$ = this.http.get<any>(`${environment.BACKEND_API_BASE_URL}/api/contact-us`);
    } else {
      return of(null);
    }

    return request$.pipe(
      tap(() => console.log(`Fetching meta settings for slug: ${slug}`)),
      catchError((error) => {
        console.error(`Error fetching meta settings for slug: ${slug}`, error);
        return of(null); // fallback value on error
      })
    );
  }
}
