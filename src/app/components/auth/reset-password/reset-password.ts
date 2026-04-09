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
import { handleApiError } from "../../../shared/utils/api-error-utils";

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
  ) { }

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
          next: (response) => {
            if (response?.success) {
              this.toastr.success(
                "Password has been reset successfully.",
                "Success"
              );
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
      this.toastr.error(
        "Please fill all required fields correctly.",
        "Validation Error"
      );
    }
  }
}
