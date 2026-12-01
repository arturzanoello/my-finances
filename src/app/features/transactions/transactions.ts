import { Component, inject, OnInit, signal } from '@angular/core';
import { TransactionService } from '../../core/services/transaction.service';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-transactions',
  styleUrl: './transactions.scss',
  templateUrl: './transactions.html',
})
export class Transactions implements OnInit {
  protected readonly transactionService = inject(TransactionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);

  readonly error = signal(false);

  ngOnInit() {
    this.loading.set(true);
    this.transactionService
      .load()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef), // faz unsubscribe automatico ao mudar a rota, ou seja aborta a requisição
      )
      .subscribe({ error: () => this.error.set(true) });
  }
}
