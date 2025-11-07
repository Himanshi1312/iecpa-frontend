import { NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Auth } from '../../../services/auth-services/auth';
import { environment } from '../../../../environments/environment.development';
import { HomeServices } from '../../../services/home-services/home-services';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from "@angular/core";
import { filter, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {
  data: any = null;
  authToken: string | null = null;
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private homeService: HomeServices) { }

  ngOnInit() {
    this.checkToken();
    this.fetchData();

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkToken();
      });
  }

  checkToken() {
    if (typeof window === 'undefined') return;
    this.authToken = localStorage?.getItem('accessToken') ?? "";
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

  fetchData(): void {
    this.homeService.getSettings()
      .pipe(
        map((res: any) => {
          const data = res?.response;
          if (data?.image) {
            data.image = `${this.baseUrl}/images/logo/${data.image}`;
          }
          return data;
        }),
        catchError((error) => {
          console.error('Error fetching data:', error);
          return of(null);
        })
      )
      .subscribe((data: any | null) => {
        this.data = data;
      });
  }

}