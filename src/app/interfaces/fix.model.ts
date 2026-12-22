import { Comment } from './shared.model';

export interface Fix {
  problem: string;
  possibleProblem: string;
  cost?: number;
  possibleCost?: number;
  comments?: Comment[];
}