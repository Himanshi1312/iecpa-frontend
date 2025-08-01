import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Auth } from '../../../services/auth-services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword implements OnInit {
  formData!: FormGroup;

  constructor(private authService: Auth, private router: Router) {}

  ngOnInit(): void {
    this.formData = new FormGroup({
      email: new FormControl('')
    });
  }

  onClickSubmit(data: any) {
    const email = data.email;

    this.authService.forgotPassword(email).subscribe(success => {
      if (success) {
        alert('Reset link sent to your email.');
        this.router.navigate(['/login']);
      } else {
        alert('Failed to send reset link.');
      }
    });
  }
}
