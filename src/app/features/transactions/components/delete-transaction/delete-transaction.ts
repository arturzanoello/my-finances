import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { ITransaction } from '../../../../core/models/transaction';
import { TransactionService } from '../../../../core/services/transaction';
import { HttpErrorResponse } from '@angular/common/http';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-delete-transaction',
  styleUrl: './delete-transaction.scss',
  templateUrl: './delete-transaction.html',
})
export class DeleteTransaction {
  private readonly _dialogRef = inject<DialogRef<void>>(DialogRef);
  private readonly _transactionService = inject(TransactionService);

  protected readonly _transaction = inject<ITransaction>(DIALOG_DATA);

  protected readonly loading = signal<boolean>(false);
  protected readonly saveError = signal<string | null>(null);

  deleteTransaction() {
    const request = this._transactionService.delete(this._transaction.id);

    this.loading.set(true);
    this.saveError.set(null);

    request.subscribe({
      next: () => this.cancel(),
      error: (error: HttpErrorResponse) => {
        this.saveError.set(setErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  cancel() {
    this._dialogRef.close();
  }
}
