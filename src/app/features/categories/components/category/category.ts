import { Component, input } from '@angular/core';
import { ICategory } from '../../../../core/models/category';

@Component({
  imports: [],
  selector: 'app-category',
  styleUrl: './category.scss',
  templateUrl: './category.html',
})
export class Category {
  category = input.required<ICategory>();
}
