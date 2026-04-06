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
  selector: "app-center-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState],
  templateUrl: "./center-detail.html",
  styleUrl: "./center-detail.css",
})
export class CenterDetail extends ProtectedDetailPage {
  centerDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.centerDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(this.redirectInactive("/centers", "This center is currently locked due to inactive membership of it's owner, Please check back later."));
        }

        return this.memberServices.getCenterDetail(id).pipe(
          map((res: any) => {
            const center = res.response;

            if (!this.canViewProfile(center, { requirePayment: false })) {
              return this.redirectInactive("/centers", "This center is currently locked due to inactive membership of it's owner, Please check back later.");
            }

            return {
              ...center,
              image: storageUrl(center.image),
            };
          }),
          catchError((error) => {
            console.error("Error fetching center detail:", error);
            return of(this.redirectInactive("/centers", "This center is currently locked due to inactive membership of it's owner, Please check back later."));
          }),
          finalize(() => {
            this.stopLoading();
          })
        );
      })
    );
  }
}
