import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';
import { ICategory } from '../../../../core/models/category';
import { CategoryService } from '../../../../core/services/category';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';

@Component({
  imports: [],
  selector: 'app-delete-category',
  styleUrl: './delete-category.scss',
  templateUrl: './delete-category.html',
})
export class DeleteCategory {
  private readonly _dialogRef = inject<DialogRef<void>>(DialogRef);
  private readonly _categoryService = inject(CategoryService);

  protected readonly _category = inject<ICategory>(DIALOG_DATA);

  deleteCategoryParams = signal<number | undefined>(undefined);

  deleteCategoryResource = rxResource({
    params: () => this.deleteCategoryParams(),
    stream: ({ params }) =>
      this._categoryService.delete(params).pipe(tap(() => this._dialogRef.close())),
  });

  deleteErrorMessage = computed(() => setErrorMessage(this.deleteCategoryResource.error()));

  deleteCategory() {
    this.deleteCategoryParams.set(this._category.id);
  }

  cancel() {
    this._dialogRef.close();
  }
}
