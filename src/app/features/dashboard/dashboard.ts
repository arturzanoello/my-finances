import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { CategoryService } from '../../core/services/category';
import { TransactionService } from '../../core/services/transaction';
import { SignedValue } from '../../shared/directives/signed-value';
import { MonthYearPipe } from '../../shared/pipes/month-year';
import { addMonths, toIsoMonth } from '../../shared/utils/month';
import { setErrorMessage } from '../../shared/utils/set-error-message';
import { StatCard } from './components/stat-card/stat-card';

const LATEST_COUNT = 5;

// What <input type="month"> gives back. Browsers without a month picker show a
// plain text field, so anything typed there is checked before it is used.
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * The month's summary. Everything on the page comes from selectedMonth: changing
 * it only recomputes the computed signals below, no request is made.
 */
@Component({
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    PercentPipe,
    RouterLink,
    MonthYearPipe,
    SignedValue,
    StatCard,
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly _transactionService = inject(TransactionService);
  private readonly _categoryService = inject(CategoryService);
  private readonly _authService = inject(AuthService);

  protected readonly transactionsResource = rxResource({
    stream: () => this._transactionService.load(),
  });

  protected readonly categoriesResource = rxResource({
    stream: () => this._categoryService.load(),
  });

  protected readonly ready = computed(
    () => this.transactionsResource.hasValue() && this.categoriesResource.hasValue(),
  );

  protected readonly errorMessage = computed(() =>
    setErrorMessage(this.transactionsResource.error() ?? this.categoriesResource.error()),
  );

  private readonly _firstName = computed(
    () => this._authService.userInfo()?.name.trim().split(/\s+/)[0] ?? '',
  );

  private readonly _timeOfDay = greetingFor(new Date().getHours());

  protected readonly greeting = computed(() =>
    this._firstName() ? `${this._timeOfDay}, ${this._firstName()}` : this._timeOfDay,
  );

  protected readonly currentMonth = toIsoMonth(new Date());

  /** 'YYYY-MM': the format of <input type="month"> and the start of every transaction date */
  readonly selectedMonth = signal(this.currentMonth);

  protected readonly previousMonth = computed(() => addMonths(this.selectedMonth(), -1));

  // Transactions can't be in the future, so there is nothing to see past this month
  protected readonly isCurrentMonth = computed(() => this.selectedMonth() >= this.currentMonth);

  /* The chain: month's transactions -> summary -> last month's summary -> % change */

  protected readonly monthTransactions = computed(() => this.transactionsOf(this.selectedMonth()));

  protected readonly summary = computed(() =>
    this._transactionService.calculateSummary(this.monthTransactions()),
  );

  private readonly _previousSummary = computed(() =>
    this._transactionService.calculateSummary(this.transactionsOf(this.previousMonth())),
  );

  /** % change in expenses against last month; null when last month had none to compare with */
  protected readonly expenseChange = computed(() => {
    const previous = this._previousSummary().totalExpense;
    if (previous === 0) return null;

    return ((this.summary().totalExpense - previous) / previous) * 100;
  });

  protected readonly incomeCount = computed(
    () => this.monthTransactions().filter((t) => t.type === 'income').length,
  );

  /** Share of the income that was kept (negative when more was spent); null without income */
  protected readonly savingsRate = computed(() => {
    const { totalIncome, total } = this.summary();
    return totalIncome === 0 ? null : total / totalIncome;
  });

  protected readonly latestTransactions = computed(() =>
    // Spread first: sort() changes the array in place, and this one is the service's state.
    // Same day: the one created last comes first.
    [...this.monthTransactions()]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .slice(0, LATEST_COUNT),
  );

  // One lookup per row instead of a find() over every category
  protected readonly categoriesById = computed(
    () => new Map(this._categoryService.categories().map((category) => [category.id, category])),
  );

  changeMonth(delta: number) {
    this.selectedMonth.update((month) => addMonths(month, delta));
  }

  onMonthInput(event: Event) {
    const { value } = event.target as HTMLInputElement;

    // '' when the field is cleared
    if (MONTH_PATTERN.test(value)) {
      this.selectedMonth.set(value);
    }
  }

  private transactionsOf(month: string) {
    return this._transactionService.transactions().filter((t) => t.date.startsWith(month));
  }
}

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
