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
import { FormsModule, NgForm } from "@angular/forms";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule, FormsModule],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class LoginComponent implements OnInit {
  formData!: FormGroup;
  showPassword = false;

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.formData = new FormGroup({
      userName: new FormControl("admin", [Validators.required]),
      password: new FormControl("admin", [Validators.required]),
    });
  }


  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onClickSubmit(): void {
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

          const apiErrors = error?.error?.errors;

          // Case A: Laravel/.NET model validation errors
          if (apiErrors && typeof apiErrors === "object") {
            for (const field in apiErrors) {
              if (Array.isArray(apiErrors[field])) {
                apiErrors[field].forEach((msg: string) => {
                  this.toastr.error(msg, "Error");
                });
              }
            }
            return;
          }

          // Case B: error.error contains a simple string message
          if (typeof error?.error === "string") {
            this.toastr.error(error.error, "Error");
            return;
          }

          // Case C: error.message available
          if (error?.message) {
            this.toastr.error(error.message, "Error");
            return;
          }

          // Default fallback
          this.toastr.error("Invalid Credentials", "Error");
        },
      });
    } else {
      this.toastr.error(
        "Please fill all required fields correctly.",
        "Validation Error"
      );
    }
  }
  reloadProfileData() {
    throw new Error("Method not implemented.");
  }

}
