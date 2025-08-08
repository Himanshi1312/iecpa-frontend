import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import {
  FormGroup,
  Validators,
  FormControl,
  ReactiveFormsModule,
} from "@angular/forms";
import { Auth } from "../../../services/auth-services/auth";
import { Router, ActivatedRoute } from "@angular/router";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ToastrService } from "ngx-toastr";

@Component({
  selector: "app-reset-password",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: "./reset-password.html",
  styleUrl: "./reset-password.css",
})
export class ResetPassword implements OnInit {
  formData!: FormGroup;
  token: string = "";
  email: string = "";

  constructor(
    private authService: Auth,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.formData = new FormGroup({
      password: new FormControl("", [Validators.required]),
      confirm: new FormControl("", [Validators.required]),
    });

    this.route.queryParams.subscribe((params) => {
      this.token = params["token"];
      this.email = params["email"];
    });
  }

  onClickSubmit(): void {
    if (this.formData.valid) {
      const { password, confirm } = this.formData.value;

      if (password !== confirm) {
        this.toastr.error("Passwords do not match.", "Validation Error");
        return;
      }

      this.authService
        .resetPassword(this.token, password, this.email, confirm)
        .subscribe({
          next: () => {
            this.toastr.success(
              "Password has been reset successfully.",
              "Success"
            );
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
              this.toastr.error(
                "Reset failed. Token may be invalid or expired.",
                "Error"
              );
            }
          },
        });
    } else {
      this.toastr.error(
        "Please fill all required fields correctly.",
        "Validation Error"
      );
    }
  }
}
