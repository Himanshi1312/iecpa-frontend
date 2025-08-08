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

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.formData = new FormGroup({
      userName: new FormControl("admin", [Validators.required]),
      password: new FormControl("admin", [Validators.required]),
    });
  }

  onClickSubmit(): void {
    if (this.formData.valid) {
      const { userName, password } = this.formData.value;

      this.authService.login(userName, password).subscribe({
        next: (response) => {
          this.toastr.success("Login successful!", "Success");
          this.cdr.detectChanges();
          this.router.navigate(["/dashboard"]);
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
          }
          // if (errors && typeof errors === 'object') {
          //    const allMessages: string[] = [];

          //    for (const field in errors) {
          //      if (Array.isArray(errors[field])) {
          //        allMessages.push(...errors[field]);
          //      }
          //    }

          //    if (allMessages.length) {
          //      this.toastr.error(allMessages.join('<br/>'), "Error", { enableHtml: true });
          //    }
          //  }
          else {
            this.toastr.error("Invalid Credentials", "Error");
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
