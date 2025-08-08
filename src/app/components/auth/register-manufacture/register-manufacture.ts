import { Component, OnInit } from "@angular/core";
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
import { ChangeDetectorRef } from "@angular/core";
import { AbstractControl } from "@angular/forms";
import { ValidationErrors } from "@angular/forms";
import { RouterOutlet } from "@angular/router";
import { NgSelectModule } from "@ng-select/ng-select";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-register-manufacture",
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectModule,
    FormsModule,
    CommonModule,
  ],
  standalone: true,
  templateUrl: "./register-manufacture.html",
  styleUrl: "./register-manufacture.css",
})
export class RegisterManufacture {
  contactForm!: FormGroup;
  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router,
    private homeService: HomeServices,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      contact_person_name: [
        "",
        [Validators.required, Validators.maxLength(400)],
      ],
      email: [
        "",
        [Validators.required, Validators.email, Validators.maxLength(400)],
      ],
      password: ["", Validators.required],
      mobile: ["", [Validators.required, Validators.pattern(/^[0-9+\- ]*$/)]],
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
      business_card_advertisement: [
        null,
        [Validators.required, this.imageValidator],
      ],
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

    Object.entries(this.contactForm.value).forEach(([key, value]) => {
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
      next: (response) => {
        console.log("Form submitted successfully:", response);
        this.router.navigate(["/dashboard"]);
      },
      error: (error) => {
        console.error("Form submission failed:", error);
      },
    });
  }
}
