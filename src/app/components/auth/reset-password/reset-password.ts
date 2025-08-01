import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Auth } from '../../../services/auth-services/auth';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {
  formData!: FormGroup;
  token: string = '';
  email: string = '';

  constructor(
    private authService: Auth,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.formData = new FormGroup({
      password: new FormControl(''),
      confirm: new FormControl('')
    });

    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      this.email = params['email'];
    });
  }

  onClickSubmit(data: any) {
    const newPassword = data.password;
    const confirmPassword = data.confirm;

    this.authService.resetPassword(this.token, newPassword, this.email, confirmPassword).subscribe(success => {
      if (success) {
        alert('Password has been reset successfully.');
        this.router.navigate(['/login']);
      } else {
        alert('Reset failed. Token may be invalid or expired.');
      }
    });
  }
}
