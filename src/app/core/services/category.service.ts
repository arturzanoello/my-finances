import { inject, Service, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Category, NewCategory } from '../models/category';
import { API_URL } from '../configs/config';

@Service()
export class CategoryService {
  private readonly _httpClient = inject(HttpClient);

  private readonly CategoriesList = signal<Category[]>([]);

  readonly loading = signal<boolean>(false);

  readonly error = signal<boolean>(false);

  readonly categories = this.CategoriesList.asReadonly();

  readonly incomeCategories = computed(() =>
    this.CategoriesList().filter((category) => category.type === 'income'),
  );

  readonly expenseCategories = computed(() =>
    this.CategoriesList().filter((category) => category.type === 'expense'),
  );

  load() {
    this.error.set(false);
    this.loading.set(true);
    const categories$ = this._httpClient.get<Category[]>(`${API_URL}/categories`, {
      params: { sort: 'name' },
      timeout: 10000,
    });

    categories$.subscribe({
      next: (data) => {
        this.CategoriesList.set(data);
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
    this.loading.set(true);
    const createCategory$ = this._httpClient.post<Category>(`${API_URL}/categories`, {
      id: crypto.randomUUID(),
      newCategory,
    });

    createCategory$.subscribe({
      next: (category) => {
        this.CategoriesList.update((categories) => [...categories, category]);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
