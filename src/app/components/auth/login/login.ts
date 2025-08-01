import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Auth } from '../../../services/auth-services/auth';
import { Router, RouterLink } from '@angular/router';
import { ChangeDetectorRef } from "@angular/core";

@Component({
   selector: 'app-login',
   standalone: true,
   imports: [ReactiveFormsModule, RouterLink],
   templateUrl: './login.html',
   styleUrl: './login.css'
})
export class LoginComponent implements OnInit {
    userName: string = "";
    password: string = "";
    formData!: FormGroup;

    constructor(private authService : Auth, private router : Router, private cdr: ChangeDetectorRef) { }

    ngOnInit() {
      this.formData = new FormGroup({
         userName: new FormControl("admin"),
         password: new FormControl("admin"),
      });
    }

    onClickSubmit(data: any) {
      this.userName = data.userName;
      this.password = data.password;

      this.authService.login(this.userName, this.password)
         .subscribe( data => { 
            this.cdr.detectChanges(); 
            this.router.navigate(['/']); 
      });
    }
}