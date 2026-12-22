import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ICategory } from '../../../../core/models/category';
import { ITransaction } from '../../../../core/models/transaction';
import { RouterLink } from '@angular/router';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-transaction',
  styleUrl: './transaction.scss',
  templateUrl: './transaction.html',
})
export class Transaction {
  transaction = input.required<ITransaction>();
  category = input<ICategory>();

  delete = output<void>();
}
