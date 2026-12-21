export interface ICategory {
  id: number;
  name: string;
  color: string;
  icon: string;
  type: 'income' | 'expense';
}

export type INewCategory = Omit<ICategory, 'id'>;
