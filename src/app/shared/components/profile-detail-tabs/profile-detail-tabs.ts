import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges } from "@angular/core";

export interface ProfileDetailField {
  label: string;
  value: string;
  kind?: "text" | "link" | "image" | "mobile" | "email" | "whatsapp";
  href?: string;
}

export interface ProfileDetailTab {
  id: string;
  label: string;
  image?: string | null;
  imageAlt?: string;
  fields: ProfileDetailField[];
  emptyMessage?: string;
}

@Component({
  selector: "app-profile-detail-tabs",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./profile-detail-tabs.html",
  styleUrl: "./profile-detail-tabs.css",
})
export class ProfileDetailTabsComponent implements OnChanges {
  @Input() heading = "";
  @Input() title = "";
  @Input() subtitle = "";
  @Input() tabs: ProfileDetailTab[] = [];
  @Input() defaultTabId = "";

  activeTabId = "";

  ngOnChanges(): void {
    if (!this.tabs.length) {
      this.activeTabId = "";
      return;
    }

    const currentTab = this.tabs.find((tab) => tab.id === this.activeTabId);
    if (!currentTab) {
      this.activeTabId =
        this.tabs.find((tab) => tab.id === this.defaultTabId)?.id ??
        this.tabs[0].id;
    }
  }

  setActiveTab(tabId: string): void {
    if (this.tabs.some((tab) => tab.id === tabId)) {
      this.activeTabId = tabId;
    }
  }

  get activeTab(): ProfileDetailTab | null {
    return this.tabs.find((tab) => tab.id === this.activeTabId) ?? null;
  }

  get activeImage(): string | null {
    return this.activeTab?.image || null;
  }

  get activeImageAlt(): string {
    return this.activeTab?.imageAlt || this.title || "Profile image";
  }

  trackByTabId(_: number, tab: ProfileDetailTab): string {
    return tab.id;
  }

  trackByField(_: number, field: ProfileDetailField): string {
    return `${field.label}:${field.value}`;
  }
}
