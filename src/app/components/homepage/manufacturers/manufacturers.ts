import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-manufacturers',
  imports: [CommonModule,RouterLink],
  templateUrl: './manufacturers.html',
  styleUrl: './manufacturers.css'
})
export class Manufacturers {
  @Input() data!: Observable<any[]>;
}
