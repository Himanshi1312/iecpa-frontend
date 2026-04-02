import { Component } from "@angular/core";
import { MemberServices } from "../../services/member-services/member-services";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";
import { ActivatedRoute } from "@angular/router";
import { storageUrl } from "../../shared/utils/asset-url";
import {
  ProfileDetailField,
  ProfileDetailTabsComponent,
  ProfileDetailTab,
} from "../../shared/components/profile-detail-tabs/profile-detail-tabs";

@Component({
  selector: "app-committee-member-detail",
  standalone: true,
  imports: [CommonModule, ProfileDetailTabsComponent],
  templateUrl: "./committee-member-detail.html",
  styleUrl: "./committee-member-detail.css",
})
export class CommitteeMemberDetail {
  committeeMemberDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    this.committeeMemberDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) =>
        this.memberServices.getCommitteeMemberDetail(id).pipe(
          map((res: any) => {
            const committeeMember = res.response;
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
            return of(null);
          })
        )
      )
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
          this.field("Name", committeeMember.name),
          this.field(
            "Position",
            `${committeeMember.user_type || "Committee Member"}${committeeMember.is_commitee == 1 ? " (Committee Member)" : ""
            }`
          ),
          this.field("Phone", committeeMember.mobile),
          this.field("E-mail", committeeMember.email),
          this.field("Gender", committeeMember.gender),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(committeeMember.centre?.image) || storageUrl(committeeMember.image),
        imageAlt: committeeMember.centre?.name || committeeMember.name || "Centre image",
        fields: this.compactFields([
          this.field("Centre Name", committeeMember.centre?.name),
          this.field("Centre Email", committeeMember.centre?.email),
          this.field("Centre Contact", committeeMember.centre?.contact),
          this.field("Centre Address", committeeMember.centre?.address),
          this.field("Centre Map Link", committeeMember.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this committee member.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(committeeMember.image),
        imageAlt: committeeMember.name || "Committee member image",
        fields: this.compactFields([
          this.field("Brief Profile", committeeMember.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this committee member.",
      },
    ];
  }

  private field(label: string, value: any): ProfileDetailField | null {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    return { label, value: String(value), kind: "text" };
  }

  private compactFields(fields: Array<ProfileDetailField | null>): ProfileDetailField[] {
    return fields.filter((field): field is ProfileDetailField => field !== null);
  }
}
