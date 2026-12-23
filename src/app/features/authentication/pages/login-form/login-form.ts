import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../../core/services/auth';
import { email, form, FormField, minLength, required, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { ILoginForm } from '../../models/login';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [FormField],
  selector: 'app-login-form',
  styleUrl: './login-form.scss',
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);

  loginModel = signal<ILoginForm>({
    email: '',
    password: '',
  });

  loginForm = form(this.loginModel, (fieldPath) => {
    required(fieldPath.email, { message: 'Email is required.' });
    email(fieldPath.email, { message: 'Email is invalid.' });

    required(fieldPath.password, { message: 'Password is required.' });
    minLength(fieldPath.password, 6, { message: 'Password require at least 6 characters.' });
  });

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  // authParams = signal<ILoginForm | undefined>(undefined);

  // authResource = rxResource({
  //   params: () => this.authParams(),
  //   stream: ({ params }) =>
  //     this._authService
  //       .login(params.email, params.password)
  //       .pipe(tap(() => this._router.navigate(['/']))),
  // });
  // errorMessage = computed(() => setErrorMessage(this.authResource.error()));

  login() {
    const value = this.loginForm().value();
    const request = this._authService.login(value.email, value.password);

    this.loading.set(true);
    this.errorMessage.set(null);

    request.subscribe({
      next: () => {
        const returnUrl = this._route.snapshot.queryParamMap.get('returnUrl') ?? '/';
        this._router.navigateByUrl(returnUrl);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(setErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  onSubmit() {
    submit(this.loginForm, async () => {
      this.login();
    });
  }
}
