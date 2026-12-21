import { Routes } from '@angular/router';

export const MAIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../../features/categories/categories').then((m) => m.Categories),
  },
  {
    path: 'transactions',
    loadComponent: () =>
      import('../../features/transactions/transactions').then((m) => m.Transactions),
    children: [
      {
        path: 'new',
        loadComponent: () =>
          import('../../features/transactions/components/transaction-form/transaction-form').then(
            (m) => m.TransactionForm,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('../../features/transactions/components/transaction-form/transaction-form').then(
            (m) => m.TransactionForm,
          ),
      },
    ],
  },
];
