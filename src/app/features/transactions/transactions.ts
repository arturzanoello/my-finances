import { Component, computed, inject, signal } from '@angular/core';
import { TransactionService } from '../../core/services/transaction';
import { rxResource } from '@angular/core/rxjs-interop';
import { setErrorMessage } from '../../shared/utils/set-error-message';
import { Transaction } from './components/transaction/transaction';
import { Dialog } from '@angular/cdk/dialog';
import { ITransaction } from '../../core/models/transaction';
import { DeleteTransaction } from './components/delete-transaction/delete-transaction';
import { CategoryService } from '../../core/services/category';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MonthYearPipe } from '../../shared/pipes/month-year';

@Component({
  imports: [MonthYearPipe, Transaction, RouterLink, RouterOutlet],
  selector: 'app-transactions',
  styleUrl: './transactions.scss',
  templateUrl: './transactions.html',
})
export class Transactions {
  private readonly _dialog = inject(Dialog);

  protected readonly _transactionService = inject(TransactionService);
  private readonly _categoryService = inject(CategoryService);

  categoriesResource = rxResource({
    stream: () => this._categoryService.load(),
  });

  transactionsResource = rxResource({
    stream: () => this._transactionService.load(),
  });

  transactionsError = computed(() => setErrorMessage(this.transactionsResource.error()));

  // Newest first, split by month. Same day: the one created last comes first.
  protected readonly months = computed(() => {
    const sorted = [...this._transactionService.transactions()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
    );

    const months = new Map<string, ITransaction[]>();
    for (const transaction of sorted) {
      const month = transaction.date.slice(0, 7);
      const group = months.get(month);
      if (group) group.push(transaction);
      else months.set(month, [transaction]);
    }

    return [...months].map(([month, transactions]) => ({ month, transactions }));
  });

  protected readonly categoriesById = computed(
    () => new Map(this._categoryService.categories().map((category) => [category.id, category])),
  );

  openDeleteModal(transaction?: ITransaction) {
    this._dialog.open(DeleteTransaction, { data: transaction });
  }
}
