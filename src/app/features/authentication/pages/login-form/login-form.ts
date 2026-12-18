import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { AuthService } from '../../../../core/services/auth';
import { email, form, FormField, minLength, required } from '@angular/forms/signals';
import { rxResource } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';
import { Router } from '@angular/router';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { ILoginForm } from '../../models/login';

@Component({
  imports: [FormField],
  selector: 'app-login-form',
  styleUrl: './login-form.scss',
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);

  authModel = signal<ILoginForm>({
    email: '',
    password: '',
  });

  authForm = form(this.authModel, (fieldPath) => {
    required(fieldPath.email, { message: 'Email is required.' });
    email(fieldPath.email, { message: 'Email is invalid.' });

    required(fieldPath.password, { message: 'Password is required.' });
    minLength(fieldPath.password, 6, { message: 'Password require at least 6 characters.' });
  });

  authParams = signal<ILoginForm | undefined>(undefined);

  authResouce = rxResource({
    params: () => this.authParams(),
    stream: ({ params }) =>
      this._authService
        .login(params.email, params.password)
        .pipe(tap(() => this._router.navigate(['/']))),
  });

  errorMessage = computed(() => setErrorMessage(this.authResouce.error()));

  login() {
    const value = this.authForm().value();

    this.authParams.set(value);
  }
}
