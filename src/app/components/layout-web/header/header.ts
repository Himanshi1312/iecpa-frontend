import { NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Auth } from '../../../services/auth-services/auth';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from "@angular/core";
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {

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
    this.authToken = "34|dpIczea8oBljJZxplfOBzOsXwwlc0d6Hpd5F6rD8d56df2ab";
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
