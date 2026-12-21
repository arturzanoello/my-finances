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

@Component({
  imports: [Transaction, RouterLink, RouterOutlet],
  selector: 'app-transactions',
  styleUrl: './transactions.scss',
  templateUrl: './transactions.html',
})
export class Transactions {
  private readonly _dialog = inject(Dialog);

  protected readonly transactionService = inject(TransactionService);
  private readonly _categoryService = inject(CategoryService);

  categoriesResource = rxResource({
    stream: () => this._categoryService.load(),
  });

  transactionsResource = rxResource({
    stream: () => this.transactionService.load(),
  });

  transactionsError = computed(() => setErrorMessage(this.transactionsResource.error()));

  openDeleteModal(transaction?: ITransaction) {
    this._dialog.open(DeleteTransaction, { data: transaction });
  }
}
