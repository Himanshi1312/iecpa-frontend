import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-committee-members",
  imports: [CommonModule, RouterLink],
  templateUrl: "./committee-members.html",
  styleUrl: "./committee-members.css",
})
export class CommitteeMembers {
  @Input() data!: Observable<any[]>;
}
