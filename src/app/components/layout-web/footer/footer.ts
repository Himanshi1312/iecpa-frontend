import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  @Input() data!: Observable<any[]>;
  private router: Router;
  constructor(
    router: Router
  ) {
    this.router = router;
  }

  goToPayment() {
    this.router.navigate(['dashboard/payment']);
  }
}
