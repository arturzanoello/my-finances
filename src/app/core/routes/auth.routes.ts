import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('../../features/authentication/pages/login-form/login-form').then((m) => m.LoginForm),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('../../features/authentication/pages/register-form/register-form').then(
        (m) => m.RegisterForm,
      ),
  },
];
