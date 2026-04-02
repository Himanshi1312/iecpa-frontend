import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HomeServices } from "../../services/home-services/home-services";
import { catchError, map } from "rxjs/operators";
import { of } from "rxjs";
import { ToastrService } from "ngx-toastr";
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.css'
})
export class ContactUs {
  data: any = null;

  constructor(
    private homeServices: HomeServices,
    private toastr: ToastrService
  ) {
    this.fetchData();
  }

  contact = {
    name: "",
    email: "",
    mobile: "",
    message: ""
  };

  fetchData(): void {
    this.homeServices.getSettings()
      .pipe(
        map((res: any) => {
          const responseData = res?.response;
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
    if (form.valid) {
      this.homeServices.contactForm(this.contact).subscribe({
        next: (res) => {
          this.toastr.success("Your message has been sent!", "Success");
          form.resetForm();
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
