import { ChangeDetectorRef, Component, Input } from "@angular/core";
import { catchError, map, Observable, of } from "rxjs";
import { CommonModule } from "@angular/common";
import { Router, RouterLink } from "@angular/router";
import { HomeServices } from '../../../services/home-services/home-services';
import { environment } from "../../../../environments/environment.development";

@Component({
  selector: 'app-footer',
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrls: ['./footer.css']
})
export class Footer {

  @Input() data!: Observable<any | null>;

  private readonly baseUrl = environment.BACKEND_API_BASE_URL;

  constructor(
    private router: Router,
    private footerData$: HomeServices,
    private cdr: ChangeDetectorRef
  ) {
    this.footerData$.getSettings()
      .pipe(
        map((res: any) => {
          const data = res?.response;
          console.log("footerdata", data); 
            // ✅ your console log stays
                     console.log(this.footerData$);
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
        this.data = of(data);  // ✅ FIXED — must be Observable
        this.cdr.detectChanges();
      });
  }




  goToPayment() {
    this.router.navigate(['dashboard/payment']);
  }
}
