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
          map((res: any) => {
            const manufacturer = res.response;

            if (!this.canViewProfile(manufacturer)) {
              return this.redirectInactive(
                "/manufacturers",
                "This member's profile is currently locked due to inactive membership, Please check back later."
              );
            }

            return {
              heading: "Manufacturer Profile",
              title: manufacturer.name,
              subtitle: `${manufacturer.user_type || "Manufacturer"}${manufacturer.is_commitee == 1 ? " - Committee Member" : ""
                }`,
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
          this.field("Name", manufacturer.name),
          this.field(
            "Position",
            `${manufacturer.user_type || "Manufacturer"}${manufacturer.is_commitee == 1 ? " (Committee Member)" : ""
            }`
          ),
          this.field("Phone", manufacturer.mobile),
          this.field("E-mail", manufacturer.email),
          this.field("Gender", manufacturer.gender),
        ]),
      },
      {
        id: "centre",
        label: "Centre Details",
        image: storageUrl(manufacturer.centre?.image) || storageUrl(manufacturer.image),
        imageAlt: manufacturer.centre?.name || manufacturer.name || "Centre image",
        fields: this.compactFields([
          this.field("Centre Name", manufacturer.centre?.name),
          this.field("Centre Email", manufacturer.centre?.email),
          this.field("Centre Contact", manufacturer.centre?.contact),
          this.field("Centre Address", manufacturer.centre?.address),
          this.field("Centre Map Link", manufacturer.centre?.link),
        ]),
        emptyMessage: "Centre details are not available for this manufacturer.",
      },
      {
        id: "brief",
        label: "Brief Profile",
        image: storageUrl(manufacturer.image),
        imageAlt: manufacturer.name || "Manufacturer image",
        fields: this.compactFields([
          this.field("Brief Profile", manufacturer.brief_profile),
        ]),
        emptyMessage: "Brief profile is not available for this manufacturer.",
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
