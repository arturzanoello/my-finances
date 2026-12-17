import type { TransactionType } from '../shared/validation.ts';

// Os mesmos dados de exemplo do api/db.json do guia: 1 usuário, 7 categorias e
// 17 transações de setembro a novembro de 2026. Os "done when" do guia
// (ex.: novembro com Income $6,150.00 e Expenses $2,715.10) continuam valendo.

export const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@finance.com',
  password: '123456',
};

export const demoCategories: {
  id: number;
  name: string;
  color: string;
  icon: string;
  type: TransactionType;
}[] = [
  { id: 1, name: 'Salary', color: '#16a34a', icon: '💼', type: 'income' },
  { id: 2, name: 'Freelance', color: '#0ea5e9', icon: '💻', type: 'income' },
  { id: 3, name: 'Housing', color: '#f97316', icon: '🏠', type: 'expense' },
  { id: 4, name: 'Groceries', color: '#eab308', icon: '🛒', type: 'expense' },
  { id: 5, name: 'Transport', color: '#8b5cf6', icon: '🚌', type: 'expense' },
  { id: 6, name: 'Entertainment', color: '#ec4899', icon: '🎮', type: 'expense' },
  { id: 7, name: 'Health', color: '#ef4444', icon: '🩺', type: 'expense' },
];

// prettier-ignore
export const demoTransactions: {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: number;
  date: string;
  notes: string;
}[] = [
  { id: 1, description: 'September salary', amount: 5200, type: 'income', categoryId: 1, date: '2026-09-05', notes: '' },
  { id: 2, description: 'Rent', amount: 1500, type: 'expense', categoryId: 3, date: '2026-09-10', notes: '' },
  { id: 3, description: 'Monthly groceries', amount: 820.5, type: 'expense', categoryId: 4, date: '2026-09-12', notes: '' },
  { id: 4, description: 'Movie night', amount: 64, type: 'expense', categoryId: 6, date: '2026-09-20', notes: '' },
  { id: 5, description: 'October salary', amount: 5200, type: 'income', categoryId: 1, date: '2026-10-05', notes: '' },
  { id: 6, description: 'Client website', amount: 1800, type: 'income', categoryId: 2, date: '2026-10-14', notes: 'Landing page in Angular' },
  { id: 7, description: 'Rent', amount: 1500, type: 'expense', categoryId: 3, date: '2026-10-10', notes: '' },
  { id: 8, description: 'Monthly groceries', amount: 910.3, type: 'expense', categoryId: 4, date: '2026-10-11', notes: '' },
  { id: 9, description: 'Bus pass top-up', amount: 180, type: 'expense', categoryId: 5, date: '2026-10-02', notes: '' },
  { id: 10, description: 'Doctor appointment', amount: 250, type: 'expense', categoryId: 7, date: '2026-10-22', notes: '' },
  { id: 11, description: 'November salary', amount: 5200, type: 'income', categoryId: 1, date: '2026-11-05', notes: '' },
  { id: 12, description: 'Rent', amount: 1500, type: 'expense', categoryId: 3, date: '2026-11-10', notes: '' },
  { id: 13, description: 'Monthly groceries', amount: 765.9, type: 'expense', categoryId: 4, date: '2026-11-08', notes: '' },
  { id: 14, description: 'Uber to the airport', amount: 72.4, type: 'expense', categoryId: 5, date: '2026-11-15', notes: '' },
  { id: 15, description: 'Rock concert', amount: 280, type: 'expense', categoryId: 6, date: '2026-11-21', notes: 'Ticket + transport' },
  { id: 16, description: 'Mobile app fixes', amount: 950, type: 'income', categoryId: 2, date: '2026-11-18', notes: '' },
  { id: 17, description: 'Pharmacy', amount: 96.8, type: 'expense', categoryId: 7, date: '2026-11-19', notes: '' },
];
