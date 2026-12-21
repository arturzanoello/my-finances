import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { TransactionService } from '../../../../core/services/transaction';
import { INewTransaction } from '../../../../core/models/transaction';
import { form, required, min, FormField } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { MatSelectModule } from '@angular/material/select';
import { CategoryService } from '../../../../core/services/category';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';

/**
 * Child route of /transactions: /transactions/new and /transactions/:id.
 * The list stays on screen behind it, and the form shows itself as a native
 * modal <dialog>. Leaving the route (Cancel, Esc, save, browser back) destroys
 * this component, and the dialog goes with it.
 */
@Component({
  imports: [MatSelectModule, FormField],
  selector: 'app-transaction-form',
  styleUrl: './transaction-form.scss',
  templateUrl: './transaction-form.html',
})
export class TransactionForm {
  private readonly _router = inject(Router);
  private readonly _transactionService = inject(TransactionService);
  private readonly _categoryService = inject(CategoryService);

  private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly id = input<string>();

  protected readonly isEditing = computed(() => !!this.id());
  protected readonly loading = signal<boolean>(false);
  protected readonly saveError = signal<string | null>(null);

  transactionResource = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this._transactionService.getById(Number(params)),
  });

  transactionModel = linkedSignal<INewTransaction>(() => {
    const t = this.transactionResource.value();
    return t
      ? {
          description: t.description,
          amount: t.amount,
          type: t.type,
          categoryId: t.categoryId,
          date: t.date,
          notes: t.notes,
        }
      : { description: '', amount: 0, type: 'expense', categoryId: 0, date: '', notes: '' };
  });

  protected readonly categories = computed(() =>
    this.transactionModel().type === 'income'
      ? this._categoryService.incomeCategories()
      : this._categoryService.expenseCategories(),
  );

  transactionForm = form(this.transactionModel, (fieldPath) => {
    required(fieldPath.description, { message: 'Description is required.' });

    required(fieldPath.amount, { message: 'Amount is required.' });
    min(fieldPath.amount, 0.1, { message: 'Amount require more than 0. ' });

    required(fieldPath.categoryId, { message: 'Category is required.' });

    required(fieldPath.date, { message: 'Date is required. ' });
  });

  constructor() {
    // showModal() needs the <dialog> on the page, so it waits for the first render
    afterNextRender(() => this._dialog().nativeElement.showModal());
  }

  saveTransaction() {
    const value = this.transactionForm().value();
    const id = this.id();
    const request = id
      ? this._transactionService.update(Number(id), value)
      : this._transactionService.create(value);

    this.loading.set(true);
    this.saveError.set(null);

    request.subscribe({
      next: () => this.close(),
      error: (error: HttpErrorResponse) => {
        this.saveError.set(setErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  close() {
    this._router.navigate(['/transactions']);
  }
}
