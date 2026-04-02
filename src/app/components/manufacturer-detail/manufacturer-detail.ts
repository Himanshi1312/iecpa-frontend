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
  selector: "app-manufacturer-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState],
  templateUrl: "./manufacturer-detail.html",
  styleUrl: "./manufacturer-detail.css",
})
export class ManufacturerDetail extends ProtectedDetailPage {
  manufacturerDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.manufacturerDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(
            this.redirectInactive("/manufacturers", "This user profile is inactive")
          );
        }

        return this.memberServices.getManufactureDetail(id).pipe(
          map((res: any) => {
            const manufacturer = res.response;

            if (!this.canViewProfile(manufacturer)) {
              return this.redirectInactive(
                "/manufacturers",
                "This user profile is inactive"
              );
            }

            return {
              ...manufacturer,
              image: storageUrl(manufacturer.image),
            };
          }),
          catchError((error) => {
            console.error("Error fetching manufacturer detail:", error);
            return of(
              this.redirectInactive(
                "/manufacturers",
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
