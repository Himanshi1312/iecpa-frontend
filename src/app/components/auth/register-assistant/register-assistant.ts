import { Component } from "@angular/core";
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormControl,
} from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Auth } from "../../../services/auth-services/auth";
import { Router } from "@angular/router";
import { HomeServices } from "../../../services/home-services/home-services";
import { ToastrService } from "ngx-toastr";
import { ChangeDetectorRef } from "@angular/core";
import { AbstractControl } from "@angular/forms";
import { ValidationErrors } from "@angular/forms";
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { FormsModule } from "@angular/forms";
import {
  SearchCountryField,
  CountryISO,
} from 'ngx-intl-tel-input';
import {
  applyPhoneValidationState,
  extractPhoneParts,
  getMissingPhoneCountryCodeMessage,
  normalizeCountryCodeValue,
  syncPhoneCountryCode,
} from "../../../shared/utils/phone-utils";
import { getValidationIssues } from "../../../shared/utils/validation-utils";
import { handleApiError } from "../../../shared/utils/api-error-utils";

@Component({
  selector: "app-register-assistant",
  imports: [CommonModule, ReactiveFormsModule, FormsModule,
    NgxIntlTelInputModule],
  standalone: true,
  templateUrl: "./register-assistant.html",
  styleUrls: ["./register-assistant.css"],
})
export class RegisterAssistant {
  contactForm!: FormGroup;
  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router,
    private homeService: HomeServices,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }
  //  max length of contact fields 
  formatFieldName(field: string): string {
    return field
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  ngOnInit(): void {
    // Keep the registration form shape close to the backend payload so FormData
    // assembly later can stay predictable.
    this.contactForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      designation: ["", [Validators.required, Validators.maxLength(255)]],
      email: ["", [Validators.required, Validators.email]],
      password: ["", Validators.required],
      mobile: [null],
      country_code: [null],
      country_code_meta: [null],
      whatsapp_no: ["", []],
      whatsapp_country_code: [null],
      whatsapp_country_code_meta: [null],
      country_id: ["", Validators.required],
      state_id: ["", Validators.required],
      city_id: ["", Validators.required],
      gender: ["Male", Validators.required],
      address: [""],
      image: [null, [Validators.required, this.imageValidator]],
      centre: ["", Validators.required],
      link: ["", Validators.required],
      centre_email: ["", [Validators.required, Validators.email]],
      centre_contact: [""],
      centre_country_code: [null],
      centre_country_code_meta: [null],
      centre_address: [""],
      centre_image: [null, [Validators.required, this.imageValidator]],
      doctor_profile: [""],
      other_info: [""],
    });

    this.contactForm.get("mobile")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(this.contactForm, "mobile", "country_code", "country_code_meta");
      applyPhoneValidationState(this.contactForm.get("mobile"), { required: true });
    });

    this.contactForm.get("whatsapp_no")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(this.contactForm, "whatsapp_no", "whatsapp_country_code", "whatsapp_country_code_meta");
      applyPhoneValidationState(this.contactForm.get("whatsapp_no"), { required: false });
    });

    this.contactForm.get("centre_contact")?.valueChanges.subscribe(() => {
      syncPhoneCountryCode(this.contactForm, "centre_contact", "centre_country_code", "centre_country_code_meta");
      applyPhoneValidationState(this.contactForm.get("centre_contact"), { required: true });
    });

    applyPhoneValidationState(this.contactForm.get("mobile"), { required: true });
    applyPhoneValidationState(this.contactForm.get("whatsapp_no"), { required: false });
    applyPhoneValidationState(this.contactForm.get("centre_contact"), { required: true });

    this.loadCountries();

    this.contactForm.get("country_id")?.valueChanges.subscribe((countryId) => {
      if (countryId) {
        this.states = [];
        this.cities = [];
        this.contactForm.get("state_id")?.setValue("");
        this.contactForm.get("city_id")?.setValue("");
        this.loadStates(countryId?.id);
      }
    });

    this.contactForm.get("state_id")?.valueChanges.subscribe((stateId) => {
      if (stateId) {
        this.cities = [];
        this.contactForm.get("city_id")?.setValue("");
        this.loadCities(stateId?.id);
      }
    });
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

  loadCountries() {
    if (this.countries.length > 0) return;

    this.homeService.getCountryData().subscribe({
      next: (response: any) => {
        this.countries = response?.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading countries:", err);
      },
    });
  }

  loadStates(countryId: string | number) {
    this.homeService.getStateData(countryId).subscribe({
      next: (response: any) => {
        this.states = response?.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading states:", err);
      },
    });
  }

  loadCities(stateId: string | number) {
    this.homeService.getCityData(stateId).subscribe({
      next: (response: any) => {
        this.cities = response?.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading cities:", err);
      },
    });
  }

  get f() {
    return this.contactForm.controls;
  }

  get ecp() {
    const ecpGroup = this.contactForm.get("ecpCentre") as FormGroup;

    return {
      name: ecpGroup.get("name") as FormControl,
      email: ecpGroup.get("email") as FormControl,
      contactNumber: ecpGroup.get("contactNumber") as FormControl,
      address: ecpGroup.get("address") as FormControl,
    };
  }

  onFileChange(event: any, controlName: string, groupName?: string) {
    const file = event.target.files[0];
    if (groupName) {
      const group = this.contactForm.get(groupName) as FormGroup;
      group.patchValue({ [controlName]: file });
      group.get(controlName)?.markAsTouched();
      group.get(controlName)?.updateValueAndValidity();
    } else {
      this.contactForm.patchValue({ [controlName]: file });
      const control = this.contactForm.get(controlName);
      control?.markAsTouched();
      control?.updateValueAndValidity();
    }
  }

  submitForm() {
    syncPhoneCountryCode(this.contactForm, "mobile", "country_code", "country_code_meta");
    syncPhoneCountryCode(this.contactForm, "whatsapp_no", "whatsapp_country_code", "whatsapp_country_code_meta");
    syncPhoneCountryCode(this.contactForm, "centre_contact", "centre_country_code", "centre_country_code_meta");
    applyPhoneValidationState(this.contactForm.get("mobile"), { required: true });
    applyPhoneValidationState(this.contactForm.get("whatsapp_no"), { required: false });
    applyPhoneValidationState(this.contactForm.get("centre_contact"), { required: true });

    const countryCodeError = getMissingPhoneCountryCodeMessage(this.contactForm, [
      { phoneControlName: "mobile", codeControlName: "country_code", label: "Mobile number" },
      { phoneControlName: "whatsapp_no", codeControlName: "whatsapp_country_code", label: "WhatsApp number" },
      { phoneControlName: "centre_contact", codeControlName: "centre_country_code", label: "Centre contact number" },
    ]);

    if (countryCodeError) {
      this.toastr.error(countryCodeError, "Error");
      return;
    }

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      const invalidIssues = getValidationIssues(this.contactForm);
      console.log("Validation issues:", invalidIssues);
      // if (invalidIssues.length > 0) {
      //   const message = invalidIssues
      //     .map(({ field, errorKey, reason }) => `${field}: ${errorKey} (${reason})`)
      //     .join(" | ");
      //   this.toastr.error(message, "Error");
      // } else {
      //   this.toastr.error("Please correct the highlighted fields.", "Error");
      // }
      return;
    }

    const formData = new FormData();
    const appendPhoneField = (controlName: string, valueKey: string, codeKey: string, metaKey: string) => {
      const { digits, dialCode } = extractPhoneParts(this.contactForm.get(controlName)?.value);
      formData.append(valueKey, digits);
      formData.append(codeKey, String(this.contactForm.get(codeKey)?.value || dialCode || ""));
      formData.append(
        metaKey,
        JSON.stringify(
          normalizeCountryCodeValue(this.contactForm.get(metaKey)?.value) || {
            dialCode,
          }
        )
      );
    };

    appendPhoneField("mobile", "mobile", "country_code", "country_code_meta");
    appendPhoneField("whatsapp_no", "whatsapp_no", "whatsapp_country_code", "whatsapp_country_code_meta");
    appendPhoneField("centre_contact", "centre_contact", "centre_country_code", "centre_country_code_meta");

    Object.entries(this.contactForm.value).forEach(([key, value]) => {
      if (key === "doctor_profile") {
        if (typeof value === "string" || value instanceof Blob) {
          formData.append("brief_profile", value);
        } else if (value !== null && value !== undefined) {
          formData.append("brief_profile", JSON.stringify(value));
        }
        return;
      }

      if (key === "designation") {
        formData.append("specialization", String(value ?? ""));
        return;
      }

      if (
        ["mobile", "country_code", "whatsapp_no", "whatsapp_country_code", "centre_contact", "centre_country_code"].includes(key)
        || ["country_code_meta", "whatsapp_country_code_meta", "centre_country_code_meta"].includes(key)
      ) {
        return;
      }

      if (["country_id", "state_id", "city_id"].includes(key)) {
        if (value && typeof value === "object" && "id" in value) {
          formData.append(key, String(value.id));
        }
        return;
      }

      if (key === "ecpCentre" && typeof value === "object" && value !== null) {
        Object.entries(value).forEach(([subKey, subValue]) => {
          formData.append(`ecpCentre.${subKey}`, subValue as any);
        });
      } else {
        if (typeof value === "string" || value instanceof Blob) {
          formData.append(key, value);
        } else if (value !== null && value !== undefined) {
          formData.append(key, JSON.stringify(value));
        }
      }
    });

    formData.append("user_type", "assistant");

    this.authService.register(formData).subscribe({
      next: (response: any) => {
        if (response?.success) {
          localStorage.setItem("iecpaUserFirstLogin", "true");
          const msg = response?.message || "Registration successful!";
          this.toastr.success(msg, "Success");
          this.router.navigate(['/login']);
          if (isPlatformBrowser(this.platformId)) {
            this.authService.triggerFirstLoginModal(true);
          }
        } else {
          handleApiError(this.toastr, response, this.contactForm);
        }
      },
      error: (error) => {
        handleApiError(this.toastr, error, this.contactForm);
      }
    });
  }
}
