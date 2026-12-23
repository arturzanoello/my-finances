import { inject, Service, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ICategory, INewCategory } from '../models/category';
import { API_URL } from '../configs/config';
import { Observable, tap } from 'rxjs';

@Service()
export class CategoryService {
  private readonly _apiUrl = inject(API_URL);

  private readonly _httpClient = inject(HttpClient);

  private readonly categoriesList = signal<ICategory[]>([]);

  readonly categories = this.categoriesList.asReadonly();

  readonly incomeCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'income'),
  );

  readonly expenseCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'expense'),
  );

  load(): Observable<ICategory[]> {
    return this._httpClient
      .get<ICategory[]>(`${this._apiUrl}/categories`, {
        params: { _sort: 'name' },
        timeout: 10000,
      })
      .pipe(tap((categories) => this.categoriesList.set(categories)));
  }

  getById(id: number): Observable<ICategory> {
    return this._httpClient.get<ICategory>(`${this._apiUrl}/categories/${id}`);
  }

  create(newCategory: INewCategory): Observable<ICategory> {
    return this._httpClient
      .post<ICategory>(`${this._apiUrl}/categories`, newCategory)
      .pipe(tap((created) => this.categoriesList.update((categories) => [...categories, created])));
  }

  update(id: number, category: INewCategory): Observable<ICategory> {
    return this._httpClient
      .put<ICategory>(`${this._apiUrl}/categories/${id}`, category)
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
      .delete<void>(`${this._apiUrl}/categories/${id}`, {
        timeout: 10000,
      })
      .pipe(
        tap(() =>
          this.categoriesList.update((categories) => categories.filter((c) => c.id !== id)),
        ),
      );
  }

  clear() {
    this.categoriesList.set([]);
  }
}
