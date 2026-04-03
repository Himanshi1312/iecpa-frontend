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

@Component({
  selector: "app-practitioner-detail",
  standalone: true,
  imports: [CommonModule, ProfileDetailTabsComponent],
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
          map((res: any) => {
            const practitioner = res.response;

            if (!this.canViewProfile(practitioner)) {
              return this.redirectInactive(
                "/practitioners",
                "This member's profile is currently locked due to inactive membership, Please check back later."
              );
            }

            return {
              heading: "Practitioner Registration",
              title: practitioner.name,
              subtitle:
                practitioner.brief_profile ||
                "Use the tabs to switch between personal and centre information.",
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
          this.textField("Email Address", practitioner.email),
          this.phoneField("Mobile Number", practitioner.mobile, practitioner.country_code_meta),
          this.phoneField("WhatsApp Number", practitioner.whatsapp_no, practitioner.whatsapp_country_code_meta),
          this.textField("Gender", practitioner.gender),
          this.idField("Country", practitioner.country_id),
          this.idField("State", practitioner.state_id),
          this.idField("City", practitioner.city_id),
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

  private compactFields(fields: Array<ProfileDetailField | null>): ProfileDetailField[] {
    return fields.filter((field): field is ProfileDetailField => field !== null);
  }

  private textField(label: string, value: any): ProfileDetailField | null {
    const formatted = this.formatValue(value);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "text" };
  }

  private idField(label: string, value: any): ProfileDetailField | null {
    const formatted = this.formatId(value);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "text" };
  }

  private phoneField(label: string, number: any, countryMeta: any): ProfileDetailField | null {
    const formatted = this.formatPhone(number, countryMeta);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "text" };
  }

  private linkField(label: string, value: any): ProfileDetailField | null {
    const formatted = this.formatValue(value);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "link" };
  }

  private formatValue(value: any): string {
    if (value === null || value === undefined || value === "") {
      return "Not provided";
    }

    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    return String(value);
  }

  private formatId(value: any): string {
    return value === null || value === undefined || value === ""
      ? "Not provided"
      : `#${value}`;
  }

  private formatPhone(number: any, countryMeta: any): string {
    const dialCode = this.extractDialCode(countryMeta);
    const phone = this.formatValue(number);

    if (phone === "Not provided") {
      return phone;
    }

    return dialCode ? `${phone} (${dialCode})` : phone;
  }

  private extractDialCode(meta: any): string | null {
    if (!meta) {
      return null;
    }

    if (typeof meta === "string") {
      try {
        const parsed = JSON.parse(meta);
        return parsed?.dialCode ? `+${parsed.dialCode}` : null;
      } catch {
        return null;
      }
    }

    if (typeof meta === "object" && meta.dialCode) {
      return `+${meta.dialCode}`;
    }

    return null;
  }
}
