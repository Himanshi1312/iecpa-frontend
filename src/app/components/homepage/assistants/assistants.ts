import { Component, Input } from '@angular/core';
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-assistants',
  imports: [CommonModule,RouterLink],
  templateUrl: './assistants.html',
  styleUrl: './assistants.css'
})
export class Assistants {
  @Input() data!: Observable<any[]>;
}
