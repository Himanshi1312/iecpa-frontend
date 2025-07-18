import { Component, Input } from "@angular/core";
import { Observable } from "rxjs";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-committee-members",
  imports: [CommonModule],
  templateUrl: "./committee-members.html",
  styleUrl: "./committee-members.css",
})
export class CommitteeMembers {
  @Input() data!: Observable<any[]>;
}
