import { Component, OnInit } from "@angular/core";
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
import { Router, RouterLink } from "@angular/router";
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
  PhoneNumberFormat
} from 'ngx-intl-tel-input';
import { NgSelectModule } from "@ng-select/ng-select";

@Component({
  selector: "app-register-manufacture",
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectModule,
    NgxIntlTelInputModule,
    FormsModule,
  ],
  standalone: true,
  templateUrl: "./register-manufacture.html",
  styleUrls: ["./register-manufacture.css"],
})
export class RegisterManufacture implements OnInit {
  contactForm!: FormGroup;
  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;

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
maxLengthOfContactFields(event : any){
  const input = event.target.value;
  if(input.length > 15){
    event.target.value = input.slice(0, 15);
  }
}


  formatFieldName(field: string): string {
    return field
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  ngOnInit(): void {
    // Define the form group
    this.contactForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      contact_person_name: ["", [Validators.required, Validators.maxLength(400)]],
      email: ["", [Validators.required, Validators.email, Validators.maxLength(400)]],
      password: ["", Validators.required],
      mobile: [null],
      country_code: [""],
      whatsapp_no: ["", Validators.pattern(/^[0-9+\- ]*$/)],
      country_id: ["", Validators.required],
      state_id: ["", Validators.required],
      city_id: ["", Validators.required],
      gender: ["", Validators.required],
      address: ["", Validators.required],
      image: [null, [Validators.required, this.imageValidator]],
      centre: ["", Validators.required],
      link: ["", [Validators.required, Validators.pattern(/^(https?:\/\/)[\w.-]+(\.[\w\.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=.]+$/)]],
      centre_email: ["", [Validators.required, Validators.email, Validators.maxLength(400)]],
      centre_contact: ["", [Validators.required, Validators.pattern(/^[0-9+\- ]*$/)]],
      centre_address: ["", Validators.required],
      centre_image: [null, [Validators.required, this.imageValidator]],
      doctorProfile: ["", Validators.required],
      business_card_advertisement: [null, [Validators.required, this.imageValidator]],
      otherInfo: [""],
    });

    this.contactForm.get("mobile")?.valueChanges.subscribe(value => {
      if (value) {
        this.contactForm.patchValue({
          country_code: value.dialCode || "",
          mobile_number: value.number || ""
        }, { emitEvent: false });

        console.log("Extracted Code:", value.dialCode);
        console.log("Extracted Number:", value.number);
      }
    });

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

  // Validate image types and size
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

  // Load country data
  loadCountries() {
    if (this.countries.length > 0) return;

    this.homeService.getCountryData().subscribe({
      next: (data: any) => {
        this.countries = data.response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading countries:", err);
      },
    });
  }

  // Load state data based on country
  loadStates(countryId: string | number) {
    this.homeService.getStateData(countryId).subscribe({
      next: (data: any) => {
        this.states = data.response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading states:", err);
      },
    });
  }

  // Load city data based on state
  loadCities(stateId: string | number) {
    this.homeService.getCityData(stateId).subscribe({
      next: (data: any) => {
        this.cities = data.response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading cities:", err);
      },
    });
  }

  // Get form controls for easier access
  get f() {
    return this.contactForm.controls;
  }

  // Handle file changes for images
  onFileChange(event: any, controlName: string, groupName?: string) {
    const file = event.target.files[0];
    if (groupName) {
      const group = this.contactForm.get(groupName) as FormGroup;
      group.patchValue({ [controlName]: file });
    } else {
      this.contactForm.patchValue({ [controlName]: file });
    }
  }

  // Submit form
  submitForm() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();

    // FIXED: SEND ONLY CLEANED mobile.number (REMOVE SPACES)
    const mobile = this.contactForm.get("mobile")?.value;
    if (mobile && mobile.number) {
      const cleanNumber = mobile.number.replace(/\s+/g, ""); // REMOVE ALL SPACES
      formData.append("mobile", cleanNumber);
    }
    formData.append("country_code", mobile?.dialCode || "");

    Object.entries(this.contactForm.value).forEach(([key, value]) => {

      if (key === "mobile") return; // skip mobile object, already handled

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

    formData.append("user_type", "manufacturer");

    console.log("------ FormData Start ------");
    formData.forEach((val, key) => {
      console.log(key, val, "{{{{{{{{{{}}}}}}}}}}}}");
    });

    this.authService.register(formData).subscribe({
      next: (response: any) => {
        console.log("Register API response:", response);

        if (response?.status === "success") {
          this.toastr.success("Registration successful!", "Success");
          this.router.navigate(['/dashboard']);
          if (isPlatformBrowser(this.platformId)) {
            const modal = new (window as any).bootstrap.Modal('#registerSuccessModal');
            setTimeout(() => {
              modal.show();
            }, 200);
          }
        } else {
          const errors = response?.error?.error?.errors;
          if (errors) {
            Object.keys(errors).forEach((field) => {
              const cleanFieldName = this.formatFieldName(field);
              this.toastr.error(errors[field][0], cleanFieldName);
            });
          } else {
            this.toastr.error("Unknown error occurred", "Error");
          }
        }
      }
    });
  }
}

function openModal() {}
