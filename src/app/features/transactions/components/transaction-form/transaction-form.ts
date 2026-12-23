import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { TransactionService } from '../../../../core/services/transaction';
import { INewTransaction } from '../../../../core/models/transaction';
import {
  form,
  required,
  min,
  FormField,
  minLength,
  validate,
  maxLength,
} from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { toIsoDate } from '../../../../shared/utils/iso-date';
import { MatSelectModule } from '@angular/material/select';
import { CategoryService } from '../../../../core/services/category';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';

/**
 * Child route of /transactions: /transactions/new and /transactions/:id.
 * Opens the form template in a CDK Dialog. Closing the dialog goes back to the
 * list, and leaving the route closes the dialog.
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
  private readonly _dialog = inject(Dialog);
  private readonly _destroyRef = inject(DestroyRef);

  private readonly dialogTemplate = viewChild.required<TemplateRef<unknown>>('dialog');

  readonly id = input<string>();

  protected readonly isEditing = computed(() => !!this.id());
  protected readonly loading = signal<boolean>(false);
  protected readonly saveError = signal<string | null>(null);

  // No future dates
  protected readonly today = toIsoDate(new Date());

  transactionResource = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this._transactionService.getById(Number(params)),
  });

  protected readonly loadError = computed(() => setErrorMessage(this.transactionResource.error()));

  transactionModel = linkedSignal<INewTransaction>(() => {
    const t = this.transactionResource.hasValue() ? this.transactionResource.value() : undefined;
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
    minLength(fieldPath.description, 3, {
      message: 'Description must have at least 3 characters.',
    });
    maxLength(fieldPath.description, 60, {
      message: 'Description must have at most 60 characters.',
    });

    required(fieldPath.amount, { message: 'Amount is required.' });
    min(fieldPath.amount, 0.01, { message: 'Amount must be greater than 0.' });

    min(fieldPath.categoryId, 1, { message: 'Category is required.' });

    required(fieldPath.date, { message: 'Date is required.' });
    validate(fieldPath.date, ({ value }) =>
      value() > this.today ? { kind: 'futureDate', message: "Date can't be in the future." } : null,
    );

    maxLength(fieldPath.notes, 200, { message: 'Notes must have at most 200 characters.' });
  });

  constructor() {
    // Template is only available after the first render
    afterNextRender(() => this.openDialog());
  }

  private openDialog() {
    const dialogRef = this._dialog.open(this.dialogTemplate(), {
      ariaLabelledBy: 'transaction-form-title',
    });

    const closed = dialogRef.closed.subscribe(() => this.close());

    // Unsubscribe first so leaving the route doesn't navigate again
    this._destroyRef.onDestroy(() => {
      closed.unsubscribe();
      dialogRef.close();
    });
  }

  onTypeChange() {
    this.transactionForm.categoryId().value.set(0);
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
