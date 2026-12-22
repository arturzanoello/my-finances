import { Directive, input } from '@angular/core';

@Directive({
  selector: '[appSignedValue]',
  host: {
    '[class.green]': 'appSignedValue() > 0',
    '[class.red]': 'appSignedValue() < 0',
  },
})
export class SignedValue {
  readonly appSignedValue = input.required<number>();
}
