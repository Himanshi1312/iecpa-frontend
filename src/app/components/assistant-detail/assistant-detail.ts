import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { MemberServices } from "../../services/member-services/member-services";
import { storageUrl } from "../../shared/utils/asset-url";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import {
  ProfileDetailField,
  ProfileDetailTabsComponent,
  ProfileDetailTab,
} from "../../shared/components/profile-detail-tabs/profile-detail-tabs";
import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";

@Component({
  selector: "app-assistant-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState, ProfileDetailTabsComponent],
  templateUrl: "./assistant-detail.html",
  styleUrl: "./assistant-detail.css",
})
export class AssistantDetail extends ProtectedDetailPage {
  assistantDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.assistantDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(this.redirectInactive("/assistants", "This member's profile is currently locked due to inactive membership, Please check back later."));
        }

        return this.memberServices.getAssistantDetail(id).pipe(
          map((response: any) => {
            const assistant = response?.data;

            if (!this.canViewProfile(assistant)) {
              return this.redirectInactive(
                "/assistants",
                "This member's profile is currently locked due to inactive membership, Please check back later."
              );
            }

            return {
              heading: "Assistant Profile",
              title: assistant.name,
              subtitle: `${assistant.user_type || "Assistant"}${assistant.is_commitee == 1 ? " - Committee Member" : ""
                }`,
              tabs: this.buildTabs(assistant),
            };
          }),
          catchError((error) => {
            console.error("Error fetching assistant detail:", error);
            return of(
              this.redirectInactive("/assistants", "This member's profile is currently locked due to inactive membership, Please check back later.")
            );
          }),
          finalize(() => {
            this.stopLoading();
          })
        );
      })
    );
  }

  private buildTabs(assistant: any): ProfileDetailTab[] {
    return [
      {
        id: "personal",
        label: "Personal Details",
        image: storageUrl(assistant.image),
        imageAlt: assistant.name || "Assistant image",
        fields: this.compactFields([
          this.textField("Full Name", assistant.name),
          this.textField("Designation", assistant.specialization),
          this.textField("Email Address", assistant.email),
          this.phoneField("Mobile Number", assistant.mobile, assistant.country_code_meta),
          this.phoneField("WhatsApp Number", assistant.whatsapp_no, assistant.whatsapp_country_code_meta),
          this.textField("Gender", assistant.gender),
          this.textField("Country", assistant.country?.name),
          this.textField("State", assistant.state?.name),
          this.textField("City", assistant.city?.name),
          this.textField("Address", assistant.address),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(assistant.centre?.image) || storageUrl(assistant.image),
        imageAlt: assistant.centre?.name || assistant.name || "Centre image",
        fields: this.compactFields([
          this.textField("ECP Centre Name", assistant.centre?.name),
          this.textField("ECP Centre Email", assistant.centre?.email),
          this.phoneField(
            "ECP Centre Contact Number",
            assistant.centre?.contact,
            assistant.centre?.country_code_meta
          ),
          this.textField("Centre Address", assistant.centre?.address),
          this.linkField("ECP Centre Map Link", assistant.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this assistant.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(assistant.image),
        imageAlt: assistant.name || "Assistant image",
        fields: this.compactFields([
          this.textField("Brief Profile", assistant.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this assistant.",
      },
    ];
  }

}
