import { Routes } from '@angular/router';
import { Shell } from './core/layout/shell/shell';
import { NotFound } from './features/not-found/not-found';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';
import { AuthenticationScreen } from './features/authentication/layout/authentication-screen/authentication-screen';

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthenticationScreen,
    canActivate: [guestGuard],
    loadChildren: () => import('./core/routes/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/categories/categories').then((m) => m.Categories),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/transactions/transactions').then((m) => m.Transactions),
      },
    ],
  },
  {
    path: '**',
    component: NotFound,
  },
];
