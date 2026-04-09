import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from "@angular/forms";
import { Auth } from "../../../services/auth-services/auth";
import { Router, RouterLink } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { CommonModule } from "@angular/common";
import { handleApiError } from "../../../shared/utils/api-error-utils";

@Component({
  selector: "app-forgot-password",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: "./forgot-password.html",
  styleUrl: "./forgot-password.css",
})
export class ForgotPassword implements OnInit {
  formData!: FormGroup;
  isSubmitted = false;

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.formData = new FormGroup({
      email: new FormControl("", [
        Validators.required,
        Validators.email,
        Validators.maxLength(100),
      ]),
    });
  }

  get emailControl(): FormControl {
    return this.formData.get("email") as FormControl;
  }

  shouldShowError(control: FormControl): boolean {
    return control.invalid && (control.dirty || control.touched || this.isSubmitted);
  }

  onClickSubmit(): void {
    this.isSubmitted = true;

    if (this.formData.valid) {
      const { email } = this.formData.value;

      this.authService.forgotPassword(email).subscribe({
        next: (response) => {
          if (response?.success) {
            this.toastr.success("Reset link sent to your email.", "Success");
            this.cdr.detectChanges();
            this.router.navigate(["/login"]);
          } else {
            handleApiError(this.toastr, response, this.formData);
          }
        },
        error: (error) => {
          handleApiError(this.toastr, error, this.formData);
        },
      });
    } else {
      this.formData.markAllAsTouched();
      this.toastr.error(
        "Please enter a valid email address.",
        "Validation Error"
      );
    }
  }
}
