import { Component, inject, signal } from '@angular/core';
import { CategoryService } from '../../core/services/category.service';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-categories',
  styleUrl: './categories.scss',
  templateUrl: './categories.html',
})
export class Categories {
  protected readonly categoryService = inject(CategoryService);

  readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);

  readonly error = signal(false);

  ngOnInit() {
    this.loading.set(true);
    this.categoryService
      .load()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({ error: () => this.error.set(true) });
  }
}
