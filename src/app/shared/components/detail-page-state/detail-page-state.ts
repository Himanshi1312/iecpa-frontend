import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";

@Component({
  selector: "app-detail-page-state",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./detail-page-state.html",
})
export class DetailPageState {
  @Input() isLoading = false;
  @Input() isRedirecting = false;
  @Input() loadingMessage = "Loading details...";
  @Input() redirectMessage = "Access unavailable. Returning to the previous page...";
}
