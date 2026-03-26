import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth-services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
   selector: 'app-login',
   standalone: true,
   imports: [CommonModule, ReactiveFormsModule, RouterLink],
   templateUrl: './login.html',
   styleUrl: './login.css'
})
export class Login implements OnInit {
   userName: string = "";
   password: string = "";
   formData!: FormGroup;
   isSubmitted = false;

   constructor(private authService: Auth, private router: Router) { }
   ngOnInit() {
      this.formData = new FormGroup({
         userName: new FormControl("", [
            Validators.required,
            Validators.email,
            Validators.maxLength(30),
         ]),
         password: new FormControl("", [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(20),
         ]),
      });
   }

   get userNameControl(): FormControl {
      return this.formData.get('userName') as FormControl;
   }

   get passwordControl(): FormControl {
      return this.formData.get('password') as FormControl;
   }

   shouldShowError(control: FormControl): boolean {
      return control.invalid && (control.dirty || control.touched || this.isSubmitted);
   }

   onClickSubmit(data: any) {
      this.isSubmitted = true;

      if (this.formData.invalid) {
         this.formData.markAllAsTouched();
         return;
      }

      this.userName = data.userName;
      this.password = data.password;

      console.log("Login page: " + this.userName);
      console.log("Login page: " + this.password);

      this.authService.login(this.userName, this.password)
         .subscribe(data => {
            if (data) this.router.navigate(['/']);
         });
   }
}
