import { inject, Service, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Category, NewCategory } from '../models/category';
import { API_URL } from '../configs/config';

@Service()
export class CategoryService {
  private readonly apiUrl = inject(API_URL);

  private readonly _httpClient = inject(HttpClient);

  private readonly categoriesList = signal<Category[]>([]);

  readonly loading = signal<boolean>(false);

  readonly error = signal<boolean>(false);

  readonly categories = this.categoriesList.asReadonly();

  readonly incomeCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'income'),
  );

  readonly expenseCategories = computed(() =>
    this.categoriesList().filter((category) => category.type === 'expense'),
  );

  load() {
    this.error.set(false);
    this.loading.set(true);
    const categories$ = this._httpClient.get<Category[]>(`${this.apiUrl}/categories`, {
      params: { _sort: 'name' },
      timeout: 10000,
    });

    categories$.subscribe({
      next: (data) => {
        this.categoriesList.set(data);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  create(newCategory: NewCategory) {
    this.error.set(false);
    this.loading.set(true);
    const createCategory$ = this._httpClient.post<Category>(
      `${this.apiUrl}/categories`,
      newCategory,
    );

    createCategory$.subscribe({
      next: (category) => {
        this.categoriesList.update((categories) => [...categories, category]);
        this.loading.set(false);
        return 'deu boa';
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  update(id: number, category: Category) {
    this.error.set(false);
    this.loading.set(true);
    const updateCategory$ = this._httpClient.put<Category>(
      `${this.apiUrl}/categories/${id}`,
      category,
    );

    updateCategory$.subscribe({
      next: (category) => {
        this.categoriesList.update((categories) =>
          categories.map((c) => (c.id === category.id ? { ...category } : c)),
        );
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  delete(id: number) {
    this.error.set(false);
    this.loading.set(true);
    const deleteCategory$ = this._httpClient.delete(`${this.apiUrl}/categories/${id}`, {
      timeout: 10000,
    });

    deleteCategory$.subscribe({
      next: () => {
        this.categoriesList.update((categories) =>
          categories.filter((category) => category.id !== id),
        );
        this.loading.set(false);
        return 'Category deleted with success';
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
