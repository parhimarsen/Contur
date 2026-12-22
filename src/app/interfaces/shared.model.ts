export const BUTTON_STR = ['Show', 'Hide'] as const;

//Нелогично
export type Category = 'my' | 'mom' | 'dad' | 'uchenica' | 'friend' | 'none';

export interface Comment {
  text: string;
  sense?: string;
  author: Category;
}