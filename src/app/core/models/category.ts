export interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
  type: 'income' | 'expense';
}

export type NewCategory = Omit<Category, 'id'>;
