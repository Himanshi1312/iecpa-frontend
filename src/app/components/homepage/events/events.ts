import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './events.html',
  styleUrl: './events.css'
})
export class Events {
  @Input() data!: Observable<any[]>;
  ngOnInit() {
    if (this.data) {
      this.data.subscribe((members) => {
        console.log("event Data:", members);
      });
    }
  }
}
