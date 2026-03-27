import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export interface GlobalLoaderState {
  visible: boolean;
  imageUrl: string;
  message: string;
  subMessage: string;
}

export interface GlobalLoaderOptions {
  imageUrl?: string;
  message?: string;
  subMessage?: string;
}

@Injectable({
  providedIn: "root",
})
export class GlobalLoaderService {
  private baseState: GlobalLoaderState = {
    visible: false,
    imageUrl: "assets/wp-content/themes/dispnsary/assets/images/loader.svg",
    message: "Loading...",
    subMessage: "",
  };

  private activeCount = 0;
  private currentState = { ...this.baseState };
  private readonly stateSubject = new BehaviorSubject<GlobalLoaderState>(
    this.currentState
  );

  readonly state$ = this.stateSubject.asObservable();

  show(options: GlobalLoaderOptions = {}): void {
    this.activeCount += 1;

    const baseState = this.activeCount === 1 ? this.baseState : this.currentState;

    this.currentState = {
      ...baseState,
      ...options,
      visible: true,
    };

    this.stateSubject.next(this.currentState);
  }

  hide(): void {
    if (this.activeCount > 0) {
      this.activeCount -= 1;
    }

    if (this.activeCount === 0) {
      this.currentState = {
        ...this.currentState,
        visible: false,
      };
      this.stateSubject.next(this.currentState);
    }
  }

  reset(): void {
    this.activeCount = 0;
    this.currentState = { ...this.baseState };
    this.stateSubject.next(this.currentState);
  }

  setDefaults(options: GlobalLoaderOptions): void {
    this.baseState = {
      ...this.baseState,
      ...options,
    };

    if (!this.currentState.visible) {
      this.currentState = { ...this.baseState, visible: false };
    } else {
      this.currentState = {
        ...this.currentState,
        ...options,
      };
    }

    this.stateSubject.next(this.currentState);
  }

  setImageUrl(imageUrl: string): void {
    this.setDefaults({ imageUrl });
  }
}
