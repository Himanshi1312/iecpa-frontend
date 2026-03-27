import { Component, OnInit } from "@angular/core";
import { Inject, PLATFORM_ID } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormControl,
  FormsModule,
} from "@angular/forms";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { Auth } from "../../../services/auth-services/auth";
import { Router } from "@angular/router";
import { HomeServices } from "../../../services/home-services/home-services";
import { ChangeDetectorRef } from "@angular/core";
import { AbstractControl } from "@angular/forms";
import { ValidationErrors } from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import { NgSelectModule } from "@ng-select/ng-select";
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import {
  SearchCountryField,
  CountryISO,
  PhoneNumberFormat
} from 'ngx-intl-tel-input';


@Component({
  standalone: true,
  selector: 'app-register-practitioner',
  templateUrl: './register-practitioner.html',
  imports: [CommonModule, ReactiveFormsModule,
    NgxIntlTelInputModule,
    NgSelectModule,
    FormsModule,
  ]
})
export class RegisterPractitionerComponent implements OnInit {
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
    this.contactForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      email: [
        "",
        [Validators.required, Validators.email, Validators.maxLength(400)],
      ],
      password: ["", Validators.required],
      mobile: [null, Validators.required],
      country_code: [""],
      whatsapp_no: ["", [Validators.pattern(/^[0-9+\- ]*$/)]],
      country_id: ["", Validators.required],
      state_id: ["", Validators.required],
      city_id: ["", Validators.required],
      gender: ["", Validators.required],
      address: ["", Validators.required],
      image: [null, [Validators.required, this.imageValidator]],
      centre: ["", Validators.required],
      link: [
        "",
        [
          Validators.required,
          Validators.pattern(
            /^(https?:\/\/)[\w.-]+(\.[\w\.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=.]+$/
          ),
        ],
      ],
      centre_email: [
        "",
        [Validators.required, Validators.email, Validators.maxLength(400)],
      ],
      centre_contact: [
        "",
        [Validators.required, Validators.pattern(/^[0-9+\- ]*$/)],
      ],
      centre_address: ["", Validators.required],
      centre_image: [null, [Validators.required, this.imageValidator]],
      doctorProfile: ["", Validators.required],
      otherInfo: [""],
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
      next: (data: any) => {
        this.countries = data.response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading countries:", err);
      },
    });
  }

  loadStates(countryId: string | number) {
    this.homeService.getStateData(countryId).subscribe({
      next: (data: any) => {
        console.log(data);
        this.states = data.response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading states:", err);
      },
    });
  }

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
    } else {
      this.contactForm.patchValue({ [controlName]: file });
    }
  }

  submitForm() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    // Normalize the phone widget payload before serializing the rest of the form.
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

    formData.append("user_type", "practitioner");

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
          console.log("practitionersErrors", errors);
          if (errors) {
            Object.keys(errors).forEach((field) => {
              const cleanFieldName = this.formatFieldName(field); // <-- FIX APPLIED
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
