import { Component, computed, inject } from '@angular/core';
import { CategoryService } from '../../core/services/category';
import { rxResource } from '@angular/core/rxjs-interop';
import { setErrorMessage } from '../../shared/utils/set-error-message';
import { Category } from './components/category/category';
import { Dialog } from '@angular/cdk/dialog';
import { ICategory } from '../../core/models/category';
import { CategoryForm } from './components/category-form/category-form';
import { DeleteCategory } from './components/delete-category/delete-category';

@Component({
  imports: [Category],
  selector: 'app-categories',
  styleUrl: './categories.scss',
  templateUrl: './categories.html',
})
export class Categories {
  protected readonly _categoryService = inject(CategoryService);
  private readonly _dialog = inject(Dialog);

  categoryResource = rxResource({
    stream: () => this._categoryService.load(),
  });

  loading = computed(() => this.categoryResource.isLoading());

  errorMessage = computed(() => setErrorMessage(this.categoryResource.error()));

  openForm(category?: ICategory) {
    this._dialog.open(CategoryForm, { data: category });
  }

  openDeleteConfirmation(category: ICategory) {
    this._dialog.open(DeleteCategory, { data: category });
  }
}
