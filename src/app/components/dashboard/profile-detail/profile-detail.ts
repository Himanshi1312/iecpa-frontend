import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from "@angular/forms";
import { isPlatformBrowser } from "@angular/common";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { Auth } from "../../../services/auth-services/auth";
import { CommonModule } from "@angular/common";
import { Observable, of, forkJoin } from "rxjs";
import { catchError, map, finalize } from "rxjs/operators";
import { environment } from "../../../../environments/environment";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { HomeServices } from "../../../services/home-services/home-services";
import { ToastrService } from "ngx-toastr";
import { storageUrl } from "../../../shared/utils/asset-url";
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { SearchCountryField, CountryISO } from 'ngx-intl-tel-input';
import {
  applyPhoneValidationState,
  extractPhoneParts,
  getCountryISOFromCountryCode,
  normalizeCountryCodeValue,
  syncPhoneCountryCode,
} from "../../../shared/utils/phone-utils";
import { CryptoUtils } from "../../../shared/utils/crypto.utils";

@Component({
  selector: "app-profile-detail",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule, NgxIntlTelInputModule],
  templateUrl: "./profile-detail.html",
  styleUrls: ["./profile-detail.css"],
})

export class ProfileDetail implements OnInit {
  baseUrl = environment.BACKEND_API_BASE_URL;
  profileForm!: FormGroup;
  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  mobileSelectedCountryISO: CountryISO = CountryISO.India;
  whatsappSelectedCountryISO: CountryISO = CountryISO.India;
  profileData: any = null;
  imagePreviewUrl: string | ArrayBuffer | null = null;
  businessCardPreviewUrl: string | ArrayBuffer | null = null;

  constructor(
    private profileService: Dashboard,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private homeService: HomeServices,
    private toastr: ToastrService,
    private authService: Auth,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  private resolveCountryISO(value: any): CountryISO {
    const iso = getCountryISOFromCountryCode(value);
    return Object.values(CountryISO).includes(iso as CountryISO)
      ? (iso as CountryISO)
      : CountryISO.India;
  }

  private findById<T extends { id: string | number }>(
    items: T[],
    id: string | number | null | undefined
  ): T | undefined {
    return items.find((item) => String(item.id) === String(id ?? ""));
  }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      designation: ["", [Validators.required, Validators.maxLength(255)]],
      doctor_profile: ["", Validators.maxLength(4000)],
      business_card_advertisement: [null, [this.imageValidator]],
      contact_person_name: ["", [Validators.maxLength(400)]],
      email: [
        "",
        [Validators.required, Validators.email, Validators.maxLength(400)],
      ],
      mobile: [""],
      country_code: [null],
      country_code_meta: [null],
      whatsapp_no: [""],
      whatsapp_country_code: [null],
      whatsapp_country_code_meta: [null],
      gender: ["", Validators.required],
      country_id: ["", Validators.required],
      state_id: ["", Validators.required],
      city_id: ["", Validators.required],
      address: [""],
      image: [null, [this.imageValidator]],
    });

    this.profileForm.get("mobile")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(this.profileForm, "mobile", "country_code", "country_code_meta");
      this.mobileSelectedCountryISO = this.resolveCountryISO(
        this.profileForm.get("country_code_meta")?.value
      );
      applyPhoneValidationState(this.profileForm.get("mobile"), { required: true });
    });

    this.profileForm.get("whatsapp_no")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(this.profileForm, "whatsapp_no", "whatsapp_country_code", "whatsapp_country_code_meta");
      this.whatsappSelectedCountryISO = this.resolveCountryISO(
        this.profileForm.get("whatsapp_country_code_meta")?.value
      );
      applyPhoneValidationState(this.profileForm.get("whatsapp_no"), { required: false });
    });

    applyPhoneValidationState(this.profileForm.get("mobile"), { required: true });
    applyPhoneValidationState(this.profileForm.get("whatsapp_no"), { required: false });

    const id = CryptoUtils.getUserId();
    forkJoin([this.loadCountries(), this.profileService.getProfileData(id)]).subscribe({
      next: ([countries, response]) => {
        this.countries = countries;
        this.handleProfileResponse(response);
      },
      error: (err) => {
        console.error("Error during initial load:", err);
      }
    });

    this.profileForm.get("country_id")?.valueChanges.subscribe((country) => {
      if (country) {
        this.states = [];
        this.cities = [];
        this.profileForm.patchValue(
          { state_id: "", city_id: "" },
          { emitEvent: false }
        );
        this.loadStates(country?.id).subscribe();
      } else {
        this.states = [];
        this.cities = [];
        this.profileForm.patchValue(
          { state_id: "", city_id: "" },
          { emitEvent: false }
        );
      }
    });

    this.profileForm.get("state_id")?.valueChanges.subscribe((state) => {
      if (state) {
        this.cities = [];
        this.profileForm.patchValue({ city_id: "" }, { emitEvent: false });
        this.loadCities(state?.id).subscribe();
      } else {
        this.cities = [];
        this.profileForm.patchValue({ city_id: "" }, { emitEvent: false });
      }
    });

    if (isPlatformBrowser(this.platformId) && localStorage.getItem('iecpaUserFirstLogin') === 'true') {
      this.authService.triggerFirstLoginModal(true);
    }
  }

  private handleProfileResponse(response: any): void {
    if (!response?.success) return;
    this.profileData = response?.data;
    this.patchFormValues();
  }

  private patchFormValues(): void {
    if (!this.profileData) return;
    // Patch the primitive fields first
    this.profileForm.patchValue(
      {
        name: this.profileData.name,
        designation: this.profileData.specialization,
        doctor_profile: this.profileData.brief_profile,
        contact_person_name: this.profileData.contact_person_name,
        email: this.profileData.email,
        mobile: this.profileData.mobile || "",
        country_code: this.profileData.country_code || "",
        country_code_meta: this.profileData.country_code_meta || null,
        whatsapp_no: this.profileData.whatsapp_no,
        whatsapp_country_code: this.profileData.whatsapp_country_code || "",
        whatsapp_country_code_meta: this.profileData.whatsapp_country_code_meta || null,
        gender: this.profileData.gender,
        address: this.profileData.address,
      },
      { emitEvent: false }
    );

    this.mobileSelectedCountryISO = this.resolveCountryISO(
      this.profileData.country_code_meta
    );
    this.whatsappSelectedCountryISO = this.resolveCountryISO(
      this.profileData.whatsapp_country_code_meta
    );
    applyPhoneValidationState(this.profileForm.get("mobile"), { required: true });
    applyPhoneValidationState(this.profileForm.get("whatsapp_no"), { required: false });

    this.businessCardPreviewUrl = this.profileData
      .business_card_advertisement
      ? storageUrl(this.profileData.business_card_advertisement)
      : null;

    const selectedCountry = this.findById(
      this.countries,
      this.profileData.country_id
    );

    if (selectedCountry) {
      this.profileForm.patchValue(
        { country_id: selectedCountry },
        { emitEvent: false }
      );
      this.loadStates(selectedCountry.id).subscribe(() => {
        const selectedState = this.findById(
          this.states,
          this.profileData.state_id
        );
        if (selectedState) {
          this.profileForm.patchValue(
            { state_id: selectedState },
            { emitEvent: false }
          );
          this.loadCities(selectedState.id).subscribe(() => {
            const selectedCity = this.findById(
              this.cities,
              this.profileData.city_id
            );
            if (selectedCity) {
              this.profileForm.patchValue(
                { city_id: selectedCity },
                { emitEvent: false }
              );
            }
          });
        }
      });
    } else {
      this.states = [];
      this.cities = [];
      this.profileForm.patchValue(
        { state_id: "", city_id: "" },
        { emitEvent: false }
      );
    }
  }

  reloadProfileData(id: string | null | number): void {
    this.profileService.getProfileData(id).subscribe({
      next: (response: any) => {
        this.handleProfileResponse(response);
      },
      error: (err) => {
        console.error("Error loading profile data:", err);
      },
    });
  }

  loadCountries(): Observable<any> {
    if (this.countries.length > 0) {
      return of(this.countries);
    }
    return this.homeService.getCountryData().pipe(
      map((response: any) => {
        this.countries = response?.data;
        this.cdr.detectChanges();
        return this.countries;
      }),
      catchError((err) => {
        console.error("Error loading countries:", err);
        return of([]);
      })
    );
  }

  loadStates(countryId: string | number): Observable<any> {
    if (!countryId) {
      this.states = [];
      this.cdr.detectChanges();
      return of([]);
    }
    return this.homeService.getStateData(countryId).pipe(
      map((response: any) => {
        this.states = response?.data;
        this.cdr.detectChanges();
        return this.states;
      }),
      catchError((err) => {
        console.error("Error loading states:", err);
        this.states = [];
        this.cdr.detectChanges();
        return of([]);
      })
    );
  }

  loadCities(stateId: string | number): Observable<any> {
    if (!stateId) {
      this.cities = [];
      this.cdr.detectChanges();
      return of([]);
    }
    return this.homeService.getCityData(stateId).pipe(
      map((response: any) => {
        this.cities = response?.data;
        this.cdr.detectChanges();
        return this.cities;
      }),
      catchError((err) => {
        console.error("Error loading cities:", err);
        this.cities = [];
        this.cdr.detectChanges();
        return of([]);
      })
    );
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

    if (file.size > 2 * 1024 * 1024) {
      this.profileForm.get(controlName)?.setErrors({ maxSizeExceeded: true });
      return;
    }

    this.profileForm.patchValue({ [controlName]: file });
    this.profileForm.get(controlName)?.markAsTouched();
    this.profileForm.get(controlName)?.updateValueAndValidity();

    this.imagePreviewUrl = null;
    this.businessCardPreviewUrl = null;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreviewUrl = reader.result;
      this.businessCardPreviewUrl = reader.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    syncPhoneCountryCode(this.profileForm, "mobile", "country_code", "country_code_meta");
    syncPhoneCountryCode(this.profileForm, "whatsapp_no", "whatsapp_country_code", "whatsapp_country_code_meta");
    this.mobileSelectedCountryISO = this.resolveCountryISO(
      this.profileForm.get("country_code_meta")?.value
    );
    this.whatsappSelectedCountryISO = this.resolveCountryISO(
      this.profileForm.get("whatsapp_country_code_meta")?.value
    );
    applyPhoneValidationState(this.profileForm.get("mobile"), { required: true });
    applyPhoneValidationState(this.profileForm.get("whatsapp_no"), { required: false });

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    formData.append("user_type", this.profileData.user_type);

    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (key === "doctor_profile") {
        formData.append("brief_profile", String(value ?? ""));
        return;
      }
      if (key === "designation") {
        formData.append("specialization", String(value ?? ""));
        return;
      }

      if (key === "mobile" || key === "whatsapp_no") {
        const { digits, dialCode } = extractPhoneParts(value);
        formData.append(key, digits);
        if (key === "mobile") {
          formData.append("country_code", String(this.profileForm.get("country_code")?.value || dialCode || ""));
          formData.append(
            "country_code_meta",
            JSON.stringify(
              normalizeCountryCodeValue(this.profileForm.get("country_code_meta")?.value) || {
                dialCode,
              }
            )
          );
        } else {
          formData.append("whatsapp_country_code", String(this.profileForm.get("whatsapp_country_code")?.value || dialCode || ""));
          formData.append(
            "whatsapp_country_code_meta",
            JSON.stringify(
              normalizeCountryCodeValue(this.profileForm.get("whatsapp_country_code_meta")?.value) || {
                dialCode,
              }
            )
          );
        }
        return;
      }

      if (value instanceof File) {
        formData.append(key, value);
      } else if (["country_id", "state_id", "city_id"].includes(key)) {
        if (value && typeof value === "object" && "id" in value) {
          formData.append(key, String(value.id));
        } else {
          formData.append(key, "");
        }
      } else if (value !== null && value !== undefined) {
        if (
          key === "country_code" ||
          key === "country_code_meta" ||
          key === "whatsapp_country_code" ||
          key === "whatsapp_country_code_meta"
        ) {
          return;
        }
        formData.append(key, String(value));
      }
    });

    const id = CryptoUtils.getUserId();

    this.profileService.updateProfileData(formData, id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success(response.message, "Success");
          this.profileService.clearProfileCache(id);
          this.reloadProfileData(id);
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
