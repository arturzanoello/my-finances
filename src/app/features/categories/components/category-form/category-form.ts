import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { ICategory, NewCategory } from '../../../../core/models/category';
import { form, required } from '@angular/forms/signals';

@Component({
  imports: [],
  selector: 'app-category-form',
  styleUrl: './category-form.scss',
  templateUrl: './category-form.html',
})
export class CategoryForm {
  private readonly dialogRef = inject<DialogRef<ICategory>>(DialogRef);

  protected readonly category = inject<ICategory | null>(DIALOG_DATA);

  protected readonly model = signal<NewCategory>(
    this.category ?? { name: '', type: 'expense', color: '#16a34a', icon: '🏷️' },
  );
  protected readonly categoryForm = form(this.model, (path) => {
    required(path.name);
  });

  cancel() {
    this.dialogRef.close();
  }
}
