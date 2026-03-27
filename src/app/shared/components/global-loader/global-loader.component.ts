import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { Observable } from "rxjs";
import {
  GlobalLoaderService,
  GlobalLoaderState,
} from "../../services/global-loader.service";

@Component({
  selector: "app-global-loader",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./global-loader.component.html",
  styleUrls: ["./global-loader.component.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobalLoaderComponent {
  readonly state$: Observable<GlobalLoaderState>;

  constructor(private loaderService: GlobalLoaderService) {
    this.state$ = this.loaderService.state$;
  }
}
