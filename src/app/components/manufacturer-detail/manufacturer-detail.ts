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
  selector: "app-manufacturer-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState, ProfileDetailTabsComponent],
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
            this.redirectInactive("/manufacturers", "This member's profile is currently locked due to inactive membership, Please check back later.")
          );
        }

        return this.memberServices.getManufactureDetail(id).pipe(
          map((response: any) => {
            const manufacturer = response?.data;

            if (!this.canViewProfile(manufacturer)) {
              return this.redirectInactive(
                "/manufacturers",
                "This member's profile is currently locked due to inactive membership, Please check back later."
              );
            }

            return {
              heading: "Manufacturer Details",
              title: manufacturer.name,
              subtitle: "Use the tabs to switch between personal details, centre details and brief profile.",
              tabs: this.buildTabs(manufacturer),
            };
          }),
          catchError((error) => {
            console.error("Error fetching manufacturer detail:", error);
            return of(
              this.redirectInactive(
                "/manufacturers",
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

  private buildTabs(manufacturer: any): ProfileDetailTab[] {
    return [
      {
        id: "personal",
        label: "Personal Details",
        image: storageUrl(manufacturer.image),
        imageAlt: manufacturer.name || "Manufacturer image",
        fields: this.compactFields([
          this.textField("Full Name", manufacturer.name),
          this.textField("Designation", manufacturer.specialization),
          this.textField("Email Address", manufacturer.email),
          this.phoneField("Mobile Number", manufacturer.mobile, manufacturer.country_code_meta),
          this.phoneField("WhatsApp Number", manufacturer.whatsapp_no, manufacturer.whatsapp_country_code_meta),
          this.textField("Gender", manufacturer.gender),
          this.textField("Country", manufacturer.country?.name),
          this.textField("State", manufacturer.state?.name),
          this.textField("City", manufacturer.city?.name),
          this.textField("Address", manufacturer.address),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(manufacturer.centre?.image) || storageUrl(manufacturer.image),
        imageAlt: manufacturer.centre?.name || manufacturer.name || "Centre image",
        fields: this.compactFields([
          this.textField("ECP Centre Name", manufacturer.centre?.name),
          this.textField("ECP Centre Email", manufacturer.centre?.email),
          this.phoneField(
            "ECP Centre Contact Number",
            manufacturer.centre?.contact,
            manufacturer.centre?.country_code_meta
          ),
          this.textField("Centre Address", manufacturer.centre?.address),
          this.linkField("ECP Centre Map Link", manufacturer.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this manufacturer.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(manufacturer.image),
        imageAlt: manufacturer.name || "Manufacturer image",
        fields: this.compactFields([
          this.textField("Brief Profile", manufacturer.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this manufacturer.",
      },
    ];
  }

}
