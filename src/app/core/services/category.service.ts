import { inject, Service, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Category, NewCategory } from '../models/category';
import { API_URL } from '../configs/config';
import { Observable, tap } from 'rxjs';

@Service()
export class CategoryService {
  private readonly apiUrl = inject(API_URL);

  private readonly _httpClient = inject(HttpClient);

  private readonly categoriesList = signal<Category[]>([]);

  readonly categories = this.categoriesList.asReadonly();

  readonly incomeCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'income'),
  );

  readonly expenseCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'expense'),
  );

  load(): Observable<Category[]> {
    return this._httpClient
      .get<Category[]>(`${this.apiUrl}/categories`, {
        params: { _sort: 'name' },
        timeout: 10000,
      })
      .pipe(tap((categories) => this.categoriesList.set(categories)));
  }

  getById(id: number) {
    return computed(() => this.categoriesList().find((c) => c.id === id));
  }

  create(newCategory: NewCategory): Observable<Category> {
    return this._httpClient
      .post<Category>(`${this.apiUrl}/categories`, newCategory)
      .pipe(tap((created) => this.categoriesList.update((categories) => [...categories, created])));
  }

  update(id: number, category: Category): Observable<Category> {
    return this._httpClient
      .put<Category>(`${this.apiUrl}/categories/${id}`, category)
      .pipe(
        tap((updated) =>
          this.categoriesList.update((categories) =>
            categories.map((c) => (c.id === updated.id ? updated : c)),
          ),
        ),
      );
  }

  delete(id: number): Observable<void> {
    return this._httpClient
      .delete<void>(`${this.apiUrl}/categories/${id}`, {
        timeout: 10000,
      })
      .pipe(
        tap(() =>
          this.categoriesList.update((categories) => categories.filter((c) => c.id !== id)),
        ),
      );
  }
}
