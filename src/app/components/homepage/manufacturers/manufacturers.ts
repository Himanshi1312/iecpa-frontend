import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-manufacturers',
  imports: [CommonModule],
  templateUrl: './manufacturers.html',
  styleUrl: './manufacturers.css'
})
export class Manufacturers {
  @Input() data!: Observable<any[]>;
}
