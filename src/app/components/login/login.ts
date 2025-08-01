import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Auth } from '../../services/auth-services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
   selector: 'app-login',
   standalone: true,
   imports: [ReactiveFormsModule, RouterLink],
   templateUrl: './login.html',
   styleUrl: './login.css'
})
export class Login implements OnInit {
    userName: string = "";
    password: string = "";
    formData!: FormGroup;

    constructor(private authService : Auth, private router : Router) { }

    ngOnInit() {
      this.formData = new FormGroup({
         userName: new FormControl("admin"),
         password: new FormControl("admin"),
      });
    }

    onClickSubmit(data: any) {
      this.userName = data.userName;
      this.password = data.password;

      console.log("Login page: " + this.userName);
      console.log("Login page: " + this.password);

      this.authService.login(this.userName, this.password)
         .subscribe( data => { 
            if(data) this.router.navigate(['/']); 
      });
    }
}