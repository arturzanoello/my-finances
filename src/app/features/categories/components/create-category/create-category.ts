import { Component, inject } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';

@Component({
  imports: [],
  selector: 'app-create-category',
  styleUrl: './create-category.scss',
  templateUrl: './create-category.html',
})
export class CreateCategory {
  private readonly _dialog = inject(Dialog);
}
