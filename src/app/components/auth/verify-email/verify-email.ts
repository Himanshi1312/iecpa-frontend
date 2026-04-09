import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../../../services/auth-services/auth';
import { timer, Subscription, of } from 'rxjs';
import { take, catchError, finalize } from 'rxjs/operators';

type VerifyState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verify-email.html',
  styleUrls: ['./verify-email.css'],
})
export class VerifyEmail implements OnInit, OnDestroy {
  state: VerifyState = 'loading';
  message = '';
  countdown = 5;

  private timerSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: Auth,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const id = params.get('id') ?? '';
    const hash = params.get('hash') ?? '';
    const expires = params.get('expires') ?? '';
    const signature = params.get('signature') ?? '';

    if (!id || !hash) {
      this.state = 'error';
      this.message = 'Invalid verification link. Please check your email and try again.';
      return;
    }

    this.authService.verifyEmail(id, hash, expires, signature)
      .pipe(
        catchError((err) => {
          this.state = 'error';
          this.message = 'A server error occurred during verification. Please try again later.';
          console.error('Verification error:', err);
          return of(null);
        })
      )
      .subscribe((res) => {
        if (!res) return;
        if (res?.success === false) {
          this.state = 'error';
          this.message = res.message || 'Email verification failed. The link may have expired.';
        } else {
          this.state = 'success';
          this.message = res?.message || 'Your email has been successfully verified!';
          this.startCountdown();
        }
      });
  }

  private startCountdown(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.clearCountdown();
    const totalSeconds = 5;
    this.countdown = totalSeconds;

    this.timerSubscription = timer(1000, 1000)
      .pipe(take(totalSeconds))
      .subscribe({
        next: () => {
          this.countdown--;
          if (this.countdown === 0) {
            this.router.navigate(['/login']);
          }
        },
        complete: () => {
          // Fallback redirect just in case
          if (this.state === 'success') {
            this.router.navigate(['/login']);
          }
        }
      });
  }

  private clearCountdown(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
      this.timerSubscription = null;
    }
  }

  goToLogin(): void {
    this.clearCountdown();
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.clearCountdown();
  }
}
