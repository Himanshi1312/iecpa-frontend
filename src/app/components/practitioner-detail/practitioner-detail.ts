import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { MemberServices } from "../../services/member-services/member-services";
import { storageUrl } from "../../shared/utils/asset-url";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";

@Component({
  selector: "app-practitioner-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState],
  templateUrl: "./practitioner-detail.html",
  styleUrl: "./practitioner-detail.css",
})
export class PractitionerDetail extends ProtectedDetailPage {
  PractitionerDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.PractitionerDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(
            this.redirectInactive("/practitioners", "This user profile is inactive")
          );
        }

        return this.memberServices.getPractitionerDetail(id).pipe(
          map((res: any) => {
            const practitioner = res.response;

            if (!this.canViewProfile(practitioner)) {
              return this.redirectInactive(
                "/practitioners",
                "This user profile is inactive"
              );
            }

            return {
              ...practitioner,
              image: storageUrl(practitioner.image),
            };
          }),
          catchError((error) => {
            console.error("Error fetching blog detail:", error);
            return of(
              this.redirectInactive(
                "/practitioners",
                "This user profile is inactive"
              )
            );
          }),
          finalize(() => {
            this.stopLoading();
          })
        );
      })
    );
  }
}
