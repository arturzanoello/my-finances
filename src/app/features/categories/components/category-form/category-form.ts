import { Dialog } from '@angular/cdk/dialog';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { INewCategory } from '../../../../core/models/category';
import { form, required, FormField, minLength, maxLength } from '@angular/forms/signals';
import { CategoryService } from '../../../../core/services/category';
import { MatSelectModule } from '@angular/material/select';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { CATEGORY_ICONS } from './category-icons';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

@Component({
  imports: [FormField, MatSelectModule],
  selector: 'app-category-form',
  styleUrl: './category-form.scss',
  templateUrl: './category-form.html',
})
export class CategoryForm {
  private readonly _dialog = inject(Dialog);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _categoryService = inject(CategoryService);
  private readonly _router = inject(Router);

  private readonly dialogTemplate = viewChild.required<TemplateRef<unknown>>('dialog');

  readonly id = input<string>();

  protected readonly isEditing = computed(() => !!this.id());
  protected readonly loading = signal<boolean>(false);
  protected readonly saveError = signal<string | null>(null);

  categoryResource = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this._categoryService.getById(Number(params)),
  });

  protected readonly loadError = computed(() => setErrorMessage(this.categoryResource.error()));

  private readonly loadedCategory = computed(() =>
    this.categoryResource.hasValue() ? this.categoryResource.value() : undefined,
  );

  protected readonly icons = computed(() => {
    const current = this.loadedCategory()?.icon;
    return current && !CATEGORY_ICONS.includes(current)
      ? [current, ...CATEGORY_ICONS]
      : CATEGORY_ICONS;
  });

  protected readonly model = linkedSignal<INewCategory>(() => {
    const c = this.loadedCategory();
    return c
      ? {
          name: c.name,
          type: c.type,
          color: c.color,
          icon: c.icon,
        }
      : { name: '', type: 'expense', color: '#16a34a', icon: '🏷️' };
  });

  protected readonly categoryForm = form(this.model, (fieldPath) => {
    required(fieldPath.name, { message: 'Name is required.' });
    minLength(fieldPath.name, 2, { message: 'Description must have at least 3 characters.' });
    maxLength(fieldPath.name, 30, { message: 'Name must have at most 30 characters.' });

    required(fieldPath.type, { message: 'Type is required.' });

    required(fieldPath.icon, { message: 'Icon is required.' });

    required(fieldPath.color, { message: 'Color is required.' });
  });

  constructor() {
    // Template is only available after the first render
    afterNextRender(() => this.openDialog());
  }

  private openDialog() {
    const dialogRef = this._dialog.open(this.dialogTemplate(), {
      ariaLabelledBy: 'category-form-title',
    });

    const closed = dialogRef.closed.subscribe(() => this.close());

    // Unsubscribe first so leaving the route doesn't navigate again
    this._destroyRef.onDestroy(() => {
      closed.unsubscribe();
      dialogRef.close();
    });
  }

  // saveCategoryParams = signal<INewCategory | undefined>(undefined);

  // saveCategoryResource = rxResource({
  //   params: () => this.saveCategoryParams(),
  //   stream: ({ params }) => {
  //     const request = this.category
  //       ? this._categoryService.update(this.category.id, { ...params, id: this.category.id })
  //       : this._categoryService.create(params);

  //     return request.pipe(tap(() => this._dialogRef.close()));
  //   },
  // });

  // saveErrorMessage = computed(() => setErrorMessage(this.saveCategoryResource.error()));

  saveCategory() {
    const value = this.categoryForm().value();
    const id = this.id();
    const request = id
      ? this._categoryService.update(Number(id), value)
      : this._categoryService.create(value);

    this.loading.set(true);
    this.saveError.set(null);

    request.subscribe({
      next: () => this.close(),
      error: (error: HttpErrorResponse) => {
        this.saveError.set(setErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  close() {
    this._router.navigate(['/categories']);
  }
}
