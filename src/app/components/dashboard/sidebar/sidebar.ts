import { RouterOutlet } from '@angular/router';
import { Auth } from '../../../services/auth-services/auth';
import { ChangeDetectorRef } from "@angular/core";
import { Router } from '@angular/router';
import { NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { filter } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar implements OnInit{
  authToken: string | null = null;
  constructor(private authService: Auth, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.checkToken();

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkToken();
      });
  }

  checkToken() {
    this.authToken = localStorage.getItem('accessToken');
    this.cdr.detectChanges();
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('isUserLoggedIn');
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
}
