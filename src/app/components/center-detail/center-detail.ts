import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { MemberServices } from "../../services/member-services/member-services";
import { storageUrl } from "../../shared/utils/asset-url";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";
import {
  ProfileDetailField,
  ProfileDetailTabsComponent,
  ProfileDetailTab,
} from "../../shared/components/profile-detail-tabs/profile-detail-tabs";

@Component({
  selector: "app-center-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState, ProfileDetailTabsComponent],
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
          map((response: any) => {
            const center = response?.data;

            if (!this.canViewProfile(center, { requirePayment: false })) {
              return this.redirectInactive("/centers", "This center is currently locked due to inactive membership of it's owner, Please check back later.");
            }

            return {
              heading: "Centre Details",
              title: center.name,
              subtitle: "",
              tabs: this.buildTabs(center),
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

  private buildTabs(center: any): ProfileDetailTab[] {
    return [
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(center.image),
        imageAlt: center.name || "Centre image",
        fields: this.compactFields([
          this.textField("Centre Name", center.name),
          this.textField("Email Address", center.email),
          this.phoneField("Contact Number", center.contact, center.country_code_meta),
          this.textField("Address", center.address),
          this.linkField("Map Link", center.link),
        ]),
        emptyMessage: "Centre details are not available.",
      }
    ];
  }
}
