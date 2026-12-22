import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

export type StatCardVariant = 'income' | 'expense' | 'balance';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-stat-card',
  styleUrl: './stat-card.scss',
  templateUrl: './stat-card.html',
  host: {
    '[class]': "'stat-card--' + variant()",
  },
})
export class StatCard {
  readonly title = input.required<string>();
  readonly amount = input.required<number>();
  readonly icon = input.required<string>();
  readonly variant = input<StatCardVariant>('balance');
}
