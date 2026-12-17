import { inject, Service, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transaction, NewTransaction } from '../models/transaction';
import { API_URL } from '../configs/config';
import { Observable, tap } from 'rxjs';

@Service()
export class TransactionService {
  private readonly apiUrl = inject(API_URL);

  private readonly _httpClient = inject(HttpClient);

  private readonly transactionsList = signal<Transaction[]>([]);

  readonly transactions = this.transactionsList.asReadonly();

  load(): Observable<Transaction[]> {
    return this._httpClient
      .get<Transaction[]>(`${this.apiUrl}/transactions`)
      .pipe(tap((transactions) => this.transactionsList.set(transactions)));
  }

  create(transaction: NewTransaction): Observable<Transaction> {
    return this._httpClient
      .post<Transaction>(`${this.apiUrl}/transactions`, transaction)
      .pipe(
        tap((created) =>
          this.transactionsList.update((transactions) => [...transactions, created]),
        ),
      );
  }

  update(id: number, transaction: Transaction): Observable<Transaction> {
    return this._httpClient
      .put<Transaction>(`${this.apiUrl}/transactions/${id}`, transaction)
      .pipe(
        tap((updated) =>
          this.transactionsList.update((transactions) =>
            transactions.map((t) => (t.id === updated.id ? updated : t)),
          ),
        ),
      );
  }

  delete(id: number): Observable<void> {
    return this._httpClient
      .delete<void>(`${this.apiUrl}/transactions/${id}`, {
        timeout: 10000,
      })
      .pipe(
        tap(() =>
          this.transactionsList.update((transactions) => transactions.filter((t) => t.id !== id)),
        ),
      );
  }

  calculateSummary(transactions: Transaction[]) {
    const income = transactions.filter((t) => t.type === 'income');
    const totalIncome = income.reduce((acc, transaction) => acc + transaction.amount, 0);
    const expense = transactions.filter((t) => t.type === 'expense');
    const totalExpense = expense.reduce((acc, transaction) => acc + transaction.amount, 0);

    const total = totalIncome - totalExpense;

    return { totalIncome, totalExpense, total };
  }
}
