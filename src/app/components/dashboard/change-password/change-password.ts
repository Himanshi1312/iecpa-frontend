import { Component, OnInit } from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from "@angular/forms";
import { Auth } from "../../../services/auth-services/auth";
import { ActivatedRoute } from "@angular/router";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import { handleApiError } from "../../../shared/utils/api-error-utils";
import { CryptoUtils } from "../../../shared/utils/crypto.utils";

@Component({
  selector: "app-change-password",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: "./change-password.html",
  styleUrl: "./change-password.css",
})
export class ChangePassword implements OnInit {
  formData!: FormGroup;
  token: string = "";
  email: string = "";

  constructor(
    private authService: Auth,
    private route: ActivatedRoute,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.formData = new FormGroup(
      {
        password: new FormControl("", [
          Validators.required,
          Validators.minLength(6),
        ]),
        new_password: new FormControl("", [
          Validators.required,
          Validators.minLength(6),
        ]),
        confirm: new FormControl("", [Validators.required]),
      },
      { validators: this.passwordsMatchValidator }
    );

    this.route.queryParams.subscribe((params) => {
      this.token = params["token"];
      this.email = params["email"];
    });
  }

  passwordsMatchValidator(
    group: AbstractControl
  ): { [key: string]: boolean } | null {
    const newPassword = group.get("new_password")?.value;
    const confirm = group.get("confirm")?.value;
    return newPassword === confirm ? null : { mismatch: true };
  }

  onClickSubmit(data: any) {
    if (this.formData.invalid) return;

    const id = CryptoUtils.getUserId();
    const password = data.password;
    const newPassword = data.new_password;
    const confirmPassword = data.confirm;

    this.authService
      .changePassword(id, password, newPassword, confirmPassword)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.toastr.success(
              response.message || "Password changed successfully",
              "Success"
            );
            this.formData.reset();
          } else {
            // Backend returned success:false (caught by service catchError)
            const msg = response?.message || "Password change failed.";
            this.toastr.error(msg, "Error");
          }
        },
        error: (error) => {
          handleApiError(this.toastr, error, this.formData);
        },
      });
  }

  get password() {
    return this.formData.get("password");
  }
  get newPassword() {
    return this.formData.get("new_password");
  }
  get confirm() {
    return this.formData.get("confirm");
  }
}
