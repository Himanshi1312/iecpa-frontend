import { Component } from "@angular/core";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { CommonModule } from "@angular/common";
import { Observable, of } from "rxjs";
import { catchError, map, switchMap, tap } from "rxjs/operators";
import { environment } from "../../../../environments/environment.development";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-payment',
  imports: [CommonModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class Payment {
  private readonly baseUrl = environment.BACKEND_API_BASE_URL;
  bankDetail$!: Observable<any>;

  constructor(private route: ActivatedRoute, private dashboardServices: Dashboard) {
    this.bankDetail$ = this.route.queryParams.pipe(
      map(params => +params['id']),
      switchMap(id => this.dashboardServices.getPaymentData().pipe(
        map((res: any) => {
          const blog = res.response.bankdetails;
          console.log(blog)
          return {
            ...blog,
            image: `${this.baseUrl}/storage/${blog.image}`
          };
        }),
        catchError(error => {
          console.error('Error fetching assistant detail:', error);
          return of(null);
        })
      ))
    );
  }
}
