import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-publications',
  imports: [CommonModule, RouterLink],
  templateUrl: './publications.html',
  styleUrl: './publications.css'
})
export class Publications {
  @Input() data!: Observable<any[]>;
}
