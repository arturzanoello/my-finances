export interface ITransaction {
  id: number;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: number;
  date: string;
  notes: string;
}

export type INewTransaction = Omit<ITransaction, 'id'>;
