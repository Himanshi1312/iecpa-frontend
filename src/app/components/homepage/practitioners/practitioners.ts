import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-practitioners',
  imports: [CommonModule, RouterLink],
  templateUrl: './practitioners.html',
  styleUrl: './practitioners.css'
})
export class Practitioners {
  @Input() data!: Observable<any[]>;
}
