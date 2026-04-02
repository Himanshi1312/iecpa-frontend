import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { Observable, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { MemberServices } from "../../services/member-services/member-services";
import { storageUrl } from "../../shared/utils/asset-url";
import { ProtectedDetailPage } from "../../shared/utils/protected-detail-page";
import { DetailPageState } from "../../shared/components/detail-page-state/detail-page-state";

@Component({
  selector: "app-assistant-detail",
  standalone: true,
  imports: [CommonModule, DetailPageState],
  templateUrl: "./assistant-detail.html",
  styleUrl: "./assistant-detail.css",
})
export class AssistantDetail extends ProtectedDetailPage {
  assistantDetail$!: Observable<any>;

  constructor(
    private route: ActivatedRoute,
    private memberServices: MemberServices
  ) {
    super();

    this.assistantDetail$ = this.route.queryParams.pipe(
      map((params) => +params["id"]),
      switchMap((id) => {
        this.startLoading();

        if (!id) {
          return of(
            this.redirectInactive("/assistants", "This user profile is inactive")
          );
        }

        return this.memberServices.getAssistantDetail(id).pipe(
          map((res: any) => {
            const assistant = res.response;

            if (!this.canViewProfile(assistant)) {
              return this.redirectInactive(
                "/assistants",
                "This user profile is inactive"
              );
            }

            return {
              ...assistant,
              image: storageUrl(assistant.image),
            };
          }),
          catchError((error) => {
            console.error("Error fetching assistant detail:", error);
            return of(
              this.redirectInactive("/assistants", "This user profile is inactive")
            );
          }),
          finalize(() => {
            this.stopLoading();
          })
        );
      })
    );
  }
}
