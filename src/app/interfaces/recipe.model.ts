import { Comment } from './shared.model';

export interface Ingridient {
  name: string;
  description?: string;
  comment?: string;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: Ingridient[];
  productIds?: string[];
  preparationMethod?: string[];
  comments?: Comment[];
}