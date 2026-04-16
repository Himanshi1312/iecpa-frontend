import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { ActivatedRoute } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";
import {
  ProfileDetailField,
  ProfileDetailTabsComponent,
  ProfileDetailTab,
} from "../../shared/components/profile-detail-tabs/profile-detail-tabs";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";

@Component({
  selector: "app-committee-member-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState, ProfileDetailTabsComponent],
  templateUrl: "./committee-member-detail.html",
  styleUrl: "./committee-member-detail.css",
})
export class CommitteeMemberDetail extends ProtectedDetailPage {
  committeeMemberDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.committeeMemberDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(this.redirectInactive("/committee-members", "This member's profile is currently locked due to inactive membership, Please check back later."));
        }

        return this.memberServices.getCommitteeMemberDetail(id).pipe(
          map((response: any) => {
            const committeeMember = response?.data;

            // if (!this.canViewProfile(committeeMember)) {
            //   return this.redirectInactive(
            //     "/committee-members",
            //     "This member's profile is currently locked due to inactive membership, Please check back later."
            //   );
            // }

            return {
              heading: "Committee Member Profile",
              title: committeeMember.name,
              subtitle: `${committeeMember.user_type || "Committee Member"}${committeeMember.is_commitee == 1 ? " - Committee Member" : ""
                }`,
              tabs: this.buildTabs(committeeMember),
            };
          }),
          catchError((error) => {
            console.error("Error fetching committeeMember detail:", error);
            return of(
              this.redirectInactive("/committee-members", "This member's profile is currently locked due to inactive membership, Please check back later.")
            );
          }),
          finalize(() => {
            this.stopLoading();
          })
        );
      })
    );
  }

  private buildTabs(committeeMember: any): ProfileDetailTab[] {
    return [
      {
        id: "personal",
        label: "Personal Details",
        image: storageUrl(committeeMember.image),
        imageAlt: committeeMember.name || "Committee member image",
        fields: this.compactFields([
          this.textField("Full Name", committeeMember.name),
          this.textField("Designation", committeeMember.specialization),
          this.textField("Email Address", committeeMember.email),
          this.phoneField("Mobile Number", committeeMember.mobile, committeeMember.country_code_meta),
          this.phoneField("WhatsApp Number", committeeMember.whatsapp_no, committeeMember.whatsapp_country_code_meta),
          this.textField("Gender", committeeMember.gender),
          this.textField("Country", committeeMember.country?.name),
          this.textField("State", committeeMember.state?.name),
          this.textField("City", committeeMember.city?.name),
          this.textField("Address", committeeMember.address),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(committeeMember.centre?.image) || storageUrl(committeeMember.image),
        imageAlt: committeeMember.centre?.name || committeeMember.name || "Centre image",
        fields: this.compactFields([
          this.textField("ECP Centre Name", committeeMember.centre?.name),
          this.textField("ECP Centre Email", committeeMember.centre?.email),
          this.phoneField(
            "ECP Centre Contact Number",
            committeeMember.centre?.contact,
            committeeMember.centre?.country_code_meta
          ),
          this.textField("Centre Address", committeeMember.centre?.address),
          this.linkField("ECP Centre Map Link", committeeMember.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this committee member.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(committeeMember.image),
        imageAlt: committeeMember.name || "Committee member image",
        fields: this.compactFields([
          this.textField("Brief Profile", committeeMember.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this committee member.",
      },
    ];
  }

}
