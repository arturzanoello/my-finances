import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../../core/services/auth';
import { email, form, minLength, required, FormField, submit } from '@angular/forms/signals';
import { rxResource } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';
import { Router } from '@angular/router';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { IRegisterForm } from '../../models/register';

@Component({
  imports: [FormField],
  selector: 'app-register-form',
  styleUrl: './register-form.scss',
  templateUrl: './register-form.html',
})
export class RegisterForm {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);

  registerModel = signal<IRegisterForm>({
    name: '',
    email: '',
    password: '',
  });

  registerForm = form(this.registerModel, (fieldPath) => {
    required(fieldPath.name, { message: 'Name is required.' });

    required(fieldPath.email, { message: 'Email is required.' });
    email(fieldPath.email, { message: 'Email is invalid.' });

    required(fieldPath.password, { message: 'Password is required. ' });
    minLength(fieldPath.password, 8, { message: 'Password require at least 8 characters.' });
  });

  registerParams = signal<IRegisterForm | undefined>(undefined);

  registerResource = rxResource({
    params: () => this.registerParams(),
    stream: ({ params }) =>
      this._authService
        .register(params.name, params.email, params.password)
        .pipe(tap(() => this._router.navigate(['/']))),
  });

  errorMessage = computed(() => setErrorMessage(this.registerResource.error()));

  register() {
    submit(this.registerForm, async () => {
      this.registerParams.set({ ...this.registerForm().value() });
    });
  }
}
