import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HomeServices } from "../../services/home-services/home-services";
import { catchError, map } from "rxjs/operators";
import { of } from "rxjs";
import { ToastrService } from "ngx-toastr";
import { FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxIntlTelInputModule } from "ngx-intl-tel-input";
import { CountryISO, SearchCountryField } from "ngx-intl-tel-input";
import { FormControl } from "@angular/forms";
import { FormGroup } from "@angular/forms";
import { AbstractControl, ValidationErrors } from "@angular/forms";
import { ValidatorFn } from "@angular/forms";

export function phoneLengthValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    const phoneNumber = value?.number;

    if (phoneNumber.length > 7 && phoneNumber.length <= 15) {
      return null; 
    }
    return { invalidPhoneLength: true }; 
  };
}

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgxIntlTelInputModule],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.css'
})
export class ContactUs {
  data: any = null;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  @Input() showBanner: boolean = true;

  constructor(
    private homeServices: HomeServices,
    private toastr: ToastrService
  ) {
    this.fetchData();
  }
  formData = new FormGroup({
    mobile : new FormControl(null , [Validators.required, phoneLengthValidator()]),
    name : new FormControl(null, [Validators.required]),
    email : new FormControl(null, [Validators.required, Validators.email]),
    message : new FormControl(null, [Validators.required]),
    country_code : new FormControl(null)
  });

  contact = {
    name: this.formData.get('name')?.value || '',
    email: this.formData.get('email')?.value || '',
    mobile: this.formData.get('mobile')?.value || '',
    message: this.formData.get('message')?.value || '',
    country_code: this.formData.get('country_code')?.value || '',
  };

  fetchData(): void {
    this.homeServices.getSettings()
      .pipe(
        map((response: any) => {
          const responseData = response?.data;
          return responseData ? { ...responseData } : null;
        }),
        catchError((error) => {
          console.error("Error fetching settings data:", error);
          return of(null);
        })
      )
      .subscribe((data: any | null) => {
        this.data = data;
      });
  }

  submitForm(form: NgForm): void {
    const mobileValue : any = this.formData.get('mobile')?.value;

   if (mobileValue) {
    this.contact.mobile = mobileValue?.number || '';
    this.contact.country_code = mobileValue?.dialCode || '';
  }

    console.log(mobileValue);
    if(form.invalid) {
       this.formData.markAllAsTouched();
       return;
    }

    if (form.valid) {
      this.homeServices.contactForm(this.contact).subscribe({
        next: (response) => {
          this.toastr.success("Your message has been sent!", "Success");
          form.resetForm();
          this.formData.patchValue({ mobile: null});
          this.formData.get('mobile')?.markAsUntouched();
          this.formData.get('mobile')?.markAsPristine();
        },
        error: (err) => {
          console.error("Contact form error:", err);
          this.toastr.error("There was an error sending your message.", "Error");
        }
      });
    } else {
      this.toastr.error("Please fill all required fields correctly.", "Validation Error");
    }
  }

}
