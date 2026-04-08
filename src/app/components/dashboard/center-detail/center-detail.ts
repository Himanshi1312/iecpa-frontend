import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule,
  FormsModule,
} from "@angular/forms";
import { CommonModule } from "@angular/common";
import { NgSelectModule } from "@ng-select/ng-select";
import { ToastrService } from "ngx-toastr";
import { NgxIntlTelInputModule, SearchCountryField, CountryISO } from "ngx-intl-tel-input";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { environment } from "../../../../environments/environment";
import { storageUrl } from "../../../shared/utils/asset-url";
import {
  applyPhoneValidationState,
  extractPhoneParts,
  getCountryISOFromCountryCode,
  normalizeCountryCodeValue,
  syncPhoneCountryCode,
} from "../../../shared/utils/phone-utils";
import { CryptoUtils } from "../../../shared/utils/crypto.utils";

@Component({
  selector: "app-center-detail",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule, NgxIntlTelInputModule],
  templateUrl: "./center-detail.html",
  styleUrls: ["./center-detail.css"],
})
export class CenterDetailComponent implements OnInit {
  baseUrl = environment.BACKEND_API_BASE_URL;
  profileForm!: FormGroup;
  profileData: any = null;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  centreSelectedCountryISO: CountryISO = CountryISO.India;
  imagePreviewUrl: string | ArrayBuffer | null = null;
  loading = true;
  userId: string | number | null = CryptoUtils.getUserId();

  constructor(
    private profileService: Dashboard,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  private resolveCountryISO(value: any): CountryISO {
    const iso = getCountryISOFromCountryCode(value);
    return Object.values(CountryISO).includes(iso as CountryISO)
      ? (iso as CountryISO)
      : CountryISO.India;
  }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      centre: ["", Validators.required],
      centre_email: ["", [Validators.required, Validators.email]],
      centre_contact: [""],
      centre_country_code: [null],
      centre_country_code_meta: [null],
      centre_address: [""],
      link: [
        "",
        [
          Validators.required,
          Validators.pattern(/^https?:\/\/[\w\-]+(\.[\w\-]+)+[/#?]?.*$/),
        ],
      ],
      centre_image: [null, [Validators.required, this.imageValidator]],
    });

    this.profileForm.get("centre_contact")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(
        this.profileForm,
        "centre_contact",
        "centre_country_code",
        "centre_country_code_meta"
      );
      this.centreSelectedCountryISO = this.resolveCountryISO(
        this.profileForm.get("centre_country_code_meta")?.value
      );
      applyPhoneValidationState(this.profileForm.get("centre_contact"), { required: true });
    });

    applyPhoneValidationState(this.profileForm.get("centre_contact"), { required: true });
    this.reloadProfileData(this.userId);
  }

  reloadProfileData(id: string | number | null): void {
    this.loading = true;
    this.cdr.detectChanges();

    this.profileService.getCenterData(id).subscribe({
      next: (response: any) => {
        this.profileData = response?.data;
        this.profileForm.patchValue(
          {
            centre: this.profileData.name,
            centre_email: this.profileData.email,
            centre_contact: this.profileData.contact ?? "",
            centre_country_code: this.profileData.country_code ?? "",
            centre_country_code_meta: this.profileData.country_code_meta ?? null,
            centre_address: this.profileData.address,
            centre_image: this.profileData.image,
            link: this.profileData.link,
          },
          { emitEvent: false }
        );

        this.centreSelectedCountryISO = this.resolveCountryISO(
          this.profileForm.get("centre_country_code_meta")?.value
        );
        applyPhoneValidationState(this.profileForm.get("centre_contact"), { required: true });

        this.imagePreviewUrl = this.profileData.image
          ? storageUrl(this.profileData.image)
          : null;

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading profile data:", err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get f() {
    return this.profileForm.controls;
  }

  imageValidator(control: AbstractControl): ValidationErrors | null {
    const file = control.value;
    if (!file) return null;
    if (file instanceof File) {
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];
      const maxSize = 2 * 1024 * 1024;
      if (!validTypes.includes(file.type)) {
        return { invalidType: true };
      }
      if (file.size > maxSize) {
        return { maxSizeExceeded: true };
      }
    }
    return null;
  }

  onFileChange(event: any, controlName: string): void {
    const file = event.target.files[0];
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      this.profileForm.get(controlName)?.setErrors({ invalidType: true });
      return;
    }

    const maxSizeInMB = 2;
    if (file.size > maxSizeInMB * 1024 * 1024) {
      this.profileForm.get(controlName)?.setErrors({ maxSizeExceeded: true });
      return;
    }

    this.profileForm.patchValue({ [controlName]: file });
    this.profileForm.get(controlName)?.markAsTouched();
    this.profileForm.get(controlName)?.updateValueAndValidity();

    this.imagePreviewUrl = null;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreviewUrl = reader.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    syncPhoneCountryCode(
      this.profileForm,
      "centre_contact",
      "centre_country_code",
      "centre_country_code_meta"
    );
    this.centreSelectedCountryISO = this.resolveCountryISO(
      this.profileForm.get("centre_country_code_meta")?.value
    );
    applyPhoneValidationState(this.profileForm.get("centre_contact"), { required: true });

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    formData.append("user_id", this.userId as string);

    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (key === "centre_image") {
        if (value instanceof File) {
          formData.append(key, value);
        }
        return;
      }

      if (key === "centre_contact") {
        const { digits, dialCode } = extractPhoneParts(value);
        formData.append(key, digits);
        formData.append(
          "centre_country_code",
          String(this.profileForm.get("centre_country_code")?.value || dialCode || "")
        );
        formData.append(
          "centre_country_code_meta",
          JSON.stringify(
            normalizeCountryCodeValue(this.profileForm.get("centre_country_code_meta")?.value) || {
              dialCode,
            }
          )
        );
        return;
      }

      if (key === "centre_country_code" || key === "centre_country_code_meta") {
        return;
      }

      if (value instanceof File) {
        formData.append(key, value);
      } else if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });

    this.profileService
      .updateCenterData(formData, this?.profileData?.id)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.toastr.success(response.message, "Success");
            this.reloadProfileData(this.userId);
          } else {
            this.toastr.error(response.message, "Error");
          }
        },
        error: (error) => {
          console.error("Failed to update profile:", error);
        },
      });
  }
}
