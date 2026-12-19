import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { ICategory, NewCategory } from '../../../../core/models/category';
import { form, required, FormField, minLength, maxLength } from '@angular/forms/signals';
import { CategoryService } from '../../../../core/services/category';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatSelectModule } from '@angular/material/select';
import { tap } from 'rxjs';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { CATEGORY_ICONS } from './category-icons';

@Component({
  imports: [FormField, MatSelectModule],
  selector: 'app-category-form',
  styleUrl: './category-form.scss',
  templateUrl: './category-form.html',
})
export class CategoryForm {
  private readonly dialogRef = inject<DialogRef<ICategory>>(DialogRef);
  private readonly _categoryService = inject(CategoryService);

  protected readonly category = inject<ICategory | null>(DIALOG_DATA);

  protected readonly icons =
    this.category && !CATEGORY_ICONS.includes(this.category.icon)
      ? [this.category.icon, ...CATEGORY_ICONS]
      : CATEGORY_ICONS;

  protected readonly model = signal<NewCategory>(
    this.category ?? { name: '', type: 'expense', color: '#16a34a', icon: '🏷️' },
  );
  protected readonly categoryForm = form(this.model, (fieldPath) => {
    required(fieldPath.name, { message: 'Name is required.' });
    minLength(fieldPath.name, 2, { message: 'Name require at least 2 characters.' });
    maxLength(fieldPath.name, 30, { message: 'Name has more than characters.' });

    required(fieldPath.type, { message: 'Type is required.' });

    required(fieldPath.icon, { message: 'Icon is required.' });

    required(fieldPath.color, { message: 'Color is required.' });
  });

  createCategoryParams = signal<NewCategory | undefined>(undefined);

  createCategoryResource = rxResource({
    params: () => this.createCategoryParams(),
    stream: ({ params }) =>
      this._categoryService.create(params).pipe(tap(() => this.dialogRef.close())),
  });

  createCategory() {
    const value = this.categoryForm().value();

    this.createCategoryParams.set(value);
  }

  createErrorMessage = computed(() => setErrorMessage(this.createCategoryResource.error()));

  cancel() {
    this.dialogRef.close();
  }
}
