import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { MemberServices } from "../../services/member-services/member-services";
import { storageUrl } from "../../shared/utils/asset-url";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import {
  ProfileDetailTabsComponent,
  ProfileDetailField,
  ProfileDetailTab,
} from "../../shared/components/profile-detail-tabs/profile-detail-tabs";

import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";

@Component({
  selector: "app-practitioner-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState, ProfileDetailTabsComponent],
  templateUrl: "./practitioner-detail.html",
  styleUrl: "./practitioner-detail.css",
})
export class PractitionerDetail extends ProtectedDetailPage {
  PractitionerDetail$!: Observable<any>;
  loadingMessage = "Loading practitioner details...";
  redirectMessage = "Access unavailable. Returning to the previous page...";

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
            this.redirectInactive("/practitioners", "This member's profile is currently locked due to inactive membership, Please check back later.")
          );
        }

        return this.memberServices.getPractitionerDetail(id).pipe(
          map((response: any) => {
            const practitioner = response?.data;

            if (!this.canViewProfile(practitioner)) {
              return this.redirectInactive(
                "/practitioners",
                "This member's profile is currently locked due to inactive membership, Please check back later."
              );
            }

            return {
              heading: "Practitioner Details",
              title: practitioner.name,
              subtitle: "Use the tabs to switch between personal details, centre details and brief profile.",
              tabs: this.buildTabs(practitioner),
            };
          }),
          catchError((error) => {
            console.error("Error fetching blog detail:", error);
            return of(
              this.redirectInactive(
                "/practitioners",
                "This member's profile is currently locked due to inactive membership, Please check back later."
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

  private buildTabs(practitioner: any): ProfileDetailTab[] {
    return [
      {
        id: "personal",
        label: "Personal Details",
        image: storageUrl(practitioner.image),
        imageAlt: practitioner.name || "Practitioner image",
        fields: this.compactFields([
          this.textField("Full Name", practitioner.name),
          this.textField("Designation", practitioner.specialization),
          this.textField("Email Address", practitioner.email),
          this.phoneField("Mobile Number", practitioner.mobile, practitioner.country_code_meta),
          this.phoneField("WhatsApp Number", practitioner.whatsapp_no, practitioner.whatsapp_country_code_meta),
          this.textField("Gender", practitioner.gender),
          this.textField("Country", practitioner.country?.name),
          this.textField("State", practitioner.state?.name),
          this.textField("City", practitioner.city?.name),
          this.textField("Address", practitioner.address),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(practitioner.centre?.image) || storageUrl(practitioner.image),
        imageAlt: practitioner.centre?.name || "Centre image",
        fields: this.compactFields([
          this.textField("ECP Centre Name", practitioner.centre?.name),
          this.textField("ECP Centre Email", practitioner.centre?.email),
          this.phoneField(
            "ECP Centre Contact Number",
            practitioner.centre?.contact,
            practitioner.centre?.country_code_meta
          ),
          this.textField("Centre Address", practitioner.centre?.address),
          this.linkField("ECP Centre Map Link", practitioner.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this practitioner.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(practitioner.image),
        imageAlt: practitioner.name || "Practitioner image",
        fields: this.compactFields([
          this.textField("Brief Profile", practitioner.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this practitioner.",
      },
    ];
  }

}
