import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from "@angular/forms";
import { Auth } from "../../../services/auth-services/auth";
import { Router , RouterLink} from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-forgot-password",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule , RouterLink],
  templateUrl: "./forgot-password.html",
  styleUrl: "./forgot-password.css",
})
export class ForgotPassword implements OnInit {
  formData!: FormGroup;

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.formData = new FormGroup({
      email: new FormControl("", [Validators.required, Validators.email]),
    });
  }

  onClickSubmit(): void {
    if (this.formData.valid) {
      const { email } = this.formData.value;

      this.authService.forgotPassword(email).subscribe({
        next: (response) => {
          this.toastr.success("Reset link sent to your email.", "Success");
          this.cdr.detectChanges();
          this.router.navigate(["/login"]);
        },
        error: (error) => {
          const errors = error.error.errors;

          if (errors && typeof errors === "object") {
            for (const field in errors) {
              if (Array.isArray(errors[field])) {
                errors[field].forEach((msg: string) => {
                  this.toastr.error(msg, "Error");
                });
              }
            }
          } else {
            this.toastr.error("Failed to send reset link.", "Error");
          }
        },
      });
    } else {
      this.toastr.error(
        "Please enter a valid email address.",
        "Validation Error"
      );
    }
  }
}
