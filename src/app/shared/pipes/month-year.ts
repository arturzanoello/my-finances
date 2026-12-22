import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

/**
 * '2026-11' -> 'November 2026', in the app's LOCALE_ID.
 * The Date is built from its parts, in local time: new Date('2026-11') would be
 * read as UTC and show October in any timezone behind UTC, like Brazil's.
 */
@Pipe({ name: 'monthYear' })
export class MonthYearPipe implements PipeTransform {
  private readonly _formatter = new Intl.DateTimeFormat(inject(LOCALE_ID), {
    month: 'long',
    year: 'numeric',
  });

  transform(month: string): string {
    const [year, monthNumber] = month.split('-').map(Number);
    return this._formatter.format(new Date(year, monthNumber - 1, 1));
  }
}
