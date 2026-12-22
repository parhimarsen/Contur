import { Category } from './shared.model';
import { Shop } from '../configs/ShopsConfig';
import { Money } from './external.model';

const PRODUCTIONS = ['USA', 'RB'] as const;
const BRAKOVANAIA_KURTKA  = ['Karman ne zashit'] as const;
//Белпочта №116 Праспект газеты «Правда» 20, Мінск, Мінская вобласць 220089

type Package = 'banka' | 'upakovka';

export interface StoreProductItem extends ProductItem {
  address?: string;
  legalEntity?: string;
}

export interface MonthlyExpenseReport {
  id: string; // Например, '2026-11'
  monthLabel: string; // Например, 'Ноябрь 2026'
  savedAt: string; // Дата сохранения (ISO строка)
  overallTotal: number; // Общий итог (526.07)
  totalsByCategory: {
    // Итоги по вкладкам для сводки при печати
    my: number;
    mom: number;
    dad: number;
  };
  items: ProductItem[]; // Ваш массив товаров (enrichedProducts)
}

export interface Tax {
  executor: string;
  responsible: string;
  flats: number;
  payment: Money;
}

export interface ProductItem {
  id: string | number;
  countNumber?: number;
  articul?: string;
  name: string;
  description?: string[];
  category: Category;
  price?: number;
  index?: number;
  cashPrice?: number;
  cardPrice?: number;
  isImpulsiveSpending?: boolean;
  isPossiblePriceExist?: boolean;
  count: number;
  packageType?: Package;
  production?: (typeof PRODUCTIONS)[number];
  productionQrCodeNumber?: string;
  rasprostranitelRBNumber1?: string; //FBS Первая группа цифр, По нему продавец и консультант (склад) сверяют конкретное отправление в системе
  rasprostranitelRBNumber2?: string; //DBS Вторая группа цифр, Сотрудники сортировочного центра, и ПВЗ используют эти 4 крупные цифры для быстрой визуальной сверки и поиска посылки на полке без сканера
  shop: Shop[];
}