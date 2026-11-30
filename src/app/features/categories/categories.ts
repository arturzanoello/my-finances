import { Component, inject } from '@angular/core';
import { CategoryService } from '../../core/services/category.service';

@Component({
  imports: [],
  selector: 'app-categories',
  styleUrl: './categories.scss',
  templateUrl: './categories.html',
})
export class Categories {
  protected categoryService = inject(CategoryService);

  ngOnInit() {
    this.categoryService.load();
  }
}
