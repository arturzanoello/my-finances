import { Component, input, output } from '@angular/core';
import { ICategory } from '../../../../core/models/category';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-category',
  styleUrl: './category.scss',
  templateUrl: './category.html',
})
export class Category {
  category = input.required<ICategory>();

  remove = output<void>();
}
