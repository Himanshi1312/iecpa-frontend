import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-practitioners',
  imports: [CommonModule],
  templateUrl: './practitioners.html',
  styleUrl: './practitioners.css'
})
export class Practitioners {
  @Input() data!: Observable<any[]>;
}
