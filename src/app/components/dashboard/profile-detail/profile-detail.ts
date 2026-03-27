import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from "@angular/forms";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { CommonModule } from "@angular/common";
import { from, Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { environment } from "../../../../environments/environment.development";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { HomeServices } from "../../../services/home-services/home-services";
import { ToastrService } from "ngx-toastr";
import { storageUrl } from "../../../shared/utils/asset-url";
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { SearchCountryField, CountryISO, PhoneNumberFormat } from 'ngx-intl-tel-input';



@Component({
  selector: "app-profile-detail",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule , NgxIntlTelInputModule],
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
  PhoneNumberFormat = PhoneNumberFormat;
  profileData: any = null;
  imagePreviewUrl: string | ArrayBuffer | null = null;
  businessCardPreviewUrl: string | ArrayBuffer | null = null;

  constructor(
    private profileService: Dashboard,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private homeService: HomeServices,
    private toastr: ToastrService
  ) { }
    // max length of contact fields 
    maxLengthOfContactFields(event: any){
      const input = event.target.value;
      if (input.length > 15) {
        event.target.value = input.slice(0, 15);
      }
    }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(400)]],
      doctorProfile: ["", Validators.maxLength(4000)],
      business_card_advertisement: [null, [this.imageValidator]],
      contact_person_name: ["", [Validators.maxLength(400)]],
      email: [
        "",
        [Validators.required, Validators.email, Validators.maxLength(400)],
      ],
      mobile: ["", { validators: [this.phoneValidator,Validators.required], updateOn: 'change' }],
      whatsapp_no: ["", { validators: [this.phoneValidator,Validators.required], updateOn: 'change' }],
      gender: ["", Validators.required],
      country_id: ["", Validators.required],
      state_id: ["", Validators.required],
      city_id: ["", Validators.required],
      address: [""],
      image: [null, [this.imageValidator]],
    });

    this.loadCountries().subscribe(() => {
      const id = localStorage.getItem("userId");
      this.reloadProfileData(id);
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
  }

  reloadProfileData(id: string | null | number): void {
    this.profileService.getProfileData(id).subscribe({
      next: (res: any) => {
        this.profileData = res.response;

        // Patch the primitive fields first, then hydrate country/state/city
        // selects with their matching option objects once those lists arrive.
        this.profileForm.patchValue(
          {
            name: this.profileData.name,
            doctorProfile: this.profileData.brief_profile,
            contact_person_name: this.profileData.contact_person_name,
            email: this.profileData.email,
            mobile: this.profileData.mobile,
            whatsapp_no: this.profileData.whatsapp_no,
            gender: this.profileData.gender,
            address: this.profileData.address,
          },
          { emitEvent: false }
        );

        this.businessCardPreviewUrl = this.profileData
          .business_card_advertisement
          ? storageUrl(this.profileData.business_card_advertisement)
          : null;

        const selectedCountry = this.countries.find(
          (c) => c.id === this.profileData.country_id
        );

        if (selectedCountry) {
          this.profileForm.patchValue(
            { country_id: selectedCountry },
            { emitEvent: false }
          );
          this.loadStates(selectedCountry.id).subscribe(() => {
            const selectedState = this.states.find(
              (s) => s.id === this.profileData.state_id
            );
            if (selectedState) {
              this.profileForm.patchValue(
                { state_id: selectedState },
                { emitEvent: false }
              );
              this.loadCities(selectedState.id).subscribe(() => {
                const selectedCity = this.cities.find(
                  (city) => city.id === this.profileData.city_id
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
      map((data: any) => {
        this.countries = data.response;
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
      map((data: any) => {
        this.states = data.response;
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
      map((data: any) => {
        this.cities = data.response;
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

  // add phone validator
  phoneValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (!value) return null;

  if (typeof value === 'object') {
    if (!value.e164Number || !value.number) {
      return { invalidPhone: true };
    }
    if(value.valid === false){
      return { invalidPhone: true };
    }

  }

  return null;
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
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    formData.append("user_type", this.profileData.user_type);

    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value);
      } else if (["country_id", "state_id", "city_id"].includes(key)) {
        if (value && typeof value === "object" && "id" in value) {
          formData.append(key, String(value.id));
        } else {
          formData.append(key, "");
        }
      } else if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });

    const id = localStorage.getItem("userId");

    this.profileService.updateProfileData(formData, id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success(response.message, "Success");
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
