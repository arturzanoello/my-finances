import { computed, Service, signal } from '@angular/core';

@Service()
export class LoadingService {
  private readonly pending = signal(0); // not boolean because the app can execute more than 2 requests at the same time

  readonly isLoading = computed(() => this.pending() > 0);

  show() {
    this.pending.update((count) => count + 1);
  }

  hide() {
    this.pending.update((count) => Math.max(0, count - 1));
  }
}
