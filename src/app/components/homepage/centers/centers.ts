import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-centers',
  imports: [CommonModule, RouterLink],
  templateUrl: './centers.html',
  styleUrl: './centers.css'
})
export class Centers {
  @Input() data!: Observable<any[]>;
}
