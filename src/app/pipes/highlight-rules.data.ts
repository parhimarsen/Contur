export interface HighlightRule {
  blockOfText: string;
  color: string;
}

export const HOSPITAL_HIGHLIGHT_RULES: HighlightRule[] = [
  { blockOfText: 'не обязательно', color: 'red' },
  { blockOfText: 'Забрать в 301 кабинете результаты', color: 'red' },
  { blockOfText: 'Так и получилось', color: 'green' },
  {
    blockOfText: 'пойми разницу между 07:00 - 09:00(работающие) и 09:00 - 11:00(остальные)',
    color: 'green',
  },
  {
    blockOfText: 'можно было уйти, интуитивно ты же понял!',
    color: 'yellow',
  },
  {
    blockOfText: 'Сжимаешь кулак во время процедуры',
    color: 'green',
  },
  {
    blockOfText: 'важно оплатить санацию',
    color: 'green',
  },
  { blockOfText: 'для продуктового магазина', color: 'red' },
];

export const IT_HIGHLIGHT_RULES: HighlightRule[] = [
  { blockOfText: 'для продуктового магазина', color: 'red' },
];

export const RECIEPIE_HIGHLIGHT_RULES: HighlightRule[] = [
  { blockOfText: 'Роллтон', color: '#ff6b6b' }  
];
