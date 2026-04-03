import { RouterLinkActive } from '@angular/router';
import { Auth } from '../../../services/auth-services/auth';
import { ChangeDetectorRef, HostListener } from "@angular/core";
import { Router } from '@angular/router';
import { NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { filter } from 'rxjs';
import { Inject, PLATFORM_ID } from '@angular/core';
import { CryptoUtils } from '../../../shared/utils/crypto.utils';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar implements OnInit {
  authToken: string | null = null;
  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit() {
    this.checkToken();

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkToken();
      });
  }

  checkToken() {
    this.authToken = CryptoUtils.isLoggedIn() ? "true" : null;
    this.cdr.detectChanges();
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        CryptoUtils.clearStorage();
        this.authToken = null;
        this.cdr.detectChanges();
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authToken = null;
        this.router.navigate(['/']);
      }
    });
  }

  // Optional sticky header functionality (if required)
  sidebarsticky = false;

  // Uncomment if sticky behavior is required
  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.sidebarsticky = window.scrollY > 120;
    }
  }
}
