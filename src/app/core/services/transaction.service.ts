import { inject, Service, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Transaction, NewTransaction } from '../models/transaction';
import { API_URL } from '../configs/config';

@Service()
export class TransactionService {
  private readonly apiUrl = inject(API_URL);

  private readonly _httpClient = inject(HttpClient);

  private readonly transactionsList = signal<Transaction[]>([]);

  readonly loading = signal<boolean>(false);

  readonly error = signal<boolean>(false);

  readonly transactions = this.transactionsList.asReadonly();

  load() {
    this.loading.set(true);
    const transactions$ = this._httpClient.get<Transaction[]>(`${this.apiUrl}/transactions`);

    transactions$.subscribe({
      next: (transactions) => {
        this.transactionsList.set(transactions);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  create(transaction: NewTransaction) {
    this.loading.set(true);
    const createTransaction$ = this._httpClient.post<Transaction>(
      `${this.apiUrl}/transactions`,
      transaction,
    );

    createTransaction$.subscribe({
      next: (transaction) => {
        this.transactionsList.update((transactions) => [...transactions, transaction]);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  update(id: number, transaction: Transaction) {
    this.error.set(false);
    this.loading.set(true);
    const updateTransaction$ = this._httpClient.put<Transaction>(
      `${this.apiUrl}/transactions/${id}`,
      transaction,
    );

    updateTransaction$.subscribe({
      next: (transaction) => {
        this.transactionsList.update((transactions) =>
          transactions.map((t) => (t.id === transaction.id ? { ...transaction } : t)),
        );
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  delete(id: number) {
    this.error.set(false);
    this.loading.set(true);
    const deleteTransaction$ = this._httpClient.delete(`${this.apiUrl}/transactions/${id}`, {
      timeout: 10000,
    });

    deleteTransaction$.subscribe({
      next: () => {
        this.transactionsList.update((transactions) =>
          transactions.filter((transaction) => transaction.id !== id),
        );
        this.loading.set(false);
        return 'Transaction deleted with success';
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
