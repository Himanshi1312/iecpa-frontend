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
import { showApiValidationErrors } from "../../../shared/utils/api-error-utils";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class LoginComponent implements OnInit {
  formData!: FormGroup;
  showPassword = false;
  isSubmitted = false;

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.formData = new FormGroup({
      userName: new FormControl("", [
        Validators.required,
        Validators.email,
        Validators.maxLength(100),
      ]),
      password: new FormControl("", [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50),
      ]),
    });
  }

  get userNameControl(): FormControl {
    return this.formData.get("userName") as FormControl;
  }

  get passwordControl(): FormControl {
    return this.formData.get("password") as FormControl;
  }

  shouldShowError(control: FormControl): boolean {
    return control.invalid && (control.dirty || control.touched || this.isSubmitted);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onClickSubmit(): void {
    this.isSubmitted = true;

    if (this.formData.valid) {
      const { userName, password } = this.formData.value;
      this.authService.login(userName, password).subscribe({
        next: (response) => {
          console.log("Login successful:", response);
          this.toastr.success("Login successful!", "Success");
          this.cdr.detectChanges();
          this.router.navigate(["/dashboard"]);
          this.reloadProfileData();
        },
        error: (error) => {
          console.log("Login error:", error);
          showApiValidationErrors(
            this.toastr,
            error,
            "Invalid Credentials",
            "Error"
          );
        },
      });
    } else {
      this.formData.markAllAsTouched();
      this.toastr.error(
        "Please fill all required fields correctly.",
        "Validation Error"
      );
    }
  }
  reloadProfileData() {
    return;
  }

}
