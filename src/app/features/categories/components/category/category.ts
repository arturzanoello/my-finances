import { Component, input, output } from '@angular/core';
import { ICategory } from '../../../../core/models/category';

@Component({
  imports: [],
  selector: 'app-category',
  styleUrl: './category.scss',
  templateUrl: './category.html',
})
export class Category {
  category = input.required<ICategory>();

  edit = output<void>();
  remove = output<void>();
}
