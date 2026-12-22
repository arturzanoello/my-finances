import { Routes } from '@angular/router';

export const MAIN_ROUTES: Routes = [
  { path: '', redirectTo: 'categories', pathMatch: 'full' },
  {
    path: 'categories',
    loadComponent: () => import('../../features/categories/categories').then((m) => m.Categories),
    children: [
      {
        path: 'new',
        loadComponent: () =>
          import('../../features/categories/components/category-form/category-form').then(
            (m) => m.CategoryForm,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('../../features/categories/components/category-form/category-form').then(
            (m) => m.CategoryForm,
          ),
      },
    ],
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
