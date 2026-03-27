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
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { environment } from "../../../../environments/environment.development";
import { ToastrService } from "ngx-toastr";
import { storageUrl } from "../../../shared/utils/asset-url";
import { NgxIntlTelInputModule } from "ngx-intl-tel-input";
import { SearchCountryField, CountryISO, PhoneNumberFormat } from "ngx-intl-tel-input";


@Component({
  selector: "app-center-detail",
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
  PhoneNumberFormat = PhoneNumberFormat;
  imagePreviewUrl: string | ArrayBuffer | null = null;
  loading = true;
  userId: string | number | null = localStorage.getItem("userId");

  constructor(
    private profileService: Dashboard,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}
   
  // max length of contact fields 
  maxLengthOfContactFields(event : any){
        const input = event.target.value;
        if(input.length > 15){
          event.target.value = input.slice(0, 15);
        }
  }
  ngOnInit(): void {
    this.profileForm = this.fb.group({
      centre: ["", Validators.required],
      centre_email: ["", [Validators.required, Validators.email]],
      centre_contact:["", { validators: [this.phoneValidator,Validators.required], updateOn: 'change' }],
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

    this.reloadProfileData(this.userId);
  }

  reloadProfileData(id: string | number | null): void {
    this.loading = true;
    this.cdr.detectChanges();

    this.profileService.getCenterData(id).subscribe({
      next: (res: any) => {
        this.profileData = res.response;
        this.profileForm.patchValue(
          {
            centre: this.profileData.name,
            centre_email: this.profileData.email,
            centre_contact: this.profileData.contact,
            centre_address: this.profileData.address,
            centre_image: this.profileData.image,
            link: this.profileData.link,
          },
          { emitEvent: false }
        );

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
  //add phone validator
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

    const maxSizeInMB = 2;
    if (file.size > maxSizeInMB * 1024 * 1024) {
      this.profileForm.get(controlName)?.setErrors({ maxSizeExceeded: true });
      return;
    }

    this.profileForm.patchValue({ [controlName]: file });
    this.profileForm.get(controlName)?.markAsTouched();

    this.imagePreviewUrl = null;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreviewUrl = reader.result;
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
    formData.append("user_id", this.userId as string);

    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (key === "centre_image") {
        if (value instanceof File) {
          formData.append(key, value);
        }
      } else {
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
