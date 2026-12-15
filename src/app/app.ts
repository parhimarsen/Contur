import { Component, DOCUMENT, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HighlightPipe } from './pipes/highlite.pipe';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, KeyValuePipe, NgTemplateOutlet, NgClass } from '@angular/common';
import { ScheduleCardComponent } from './shared/components/scheduleCard/scheduleCardComponent';
import { PurchaseListComponent } from './shared/components/productRow/product-row/product-row-component';
import { ExpenseReceiptComponent } from './shared/components/expenseReceipt/expense-receipt-component/expense-receipt-component';
import { DailyMenuSampleComponent } from './shared/components/dailyMenuSample/daily-menu-sample-component';
import { ConturStateService } from './services/contur-state';
import {
  HOSPITAL_HIGHLIGHT_RULES,
  IT_HIGHLIGHT_RULES,
  RECIEPIE_HIGHLIGHT_RULES,
} from './pipes/highlight-rules.data';
import { TooltipDirective } from './shared/directives/tooltip/tooltip.directive';
import { StatusBadgeComponent } from './shared/components/status-badge.component';

//Используемые статусы ['issued' | 'scheduled' | 'completed' | 'cancelled']
// interface Referral {
//   // 1. Идентификаторы и статус
//   id: typeof ReferralId;
//   status: typeof Statuses;
//   issuedAt: string; // Дата выдачи направления
//   validUntil?: string; // Срок действия (в РБ нету на талоне срока действия у направления)

//   // 2. Учреждения (Откуда -> Куда)
//   sourceFacility: {
//     name: string; // Например: "УЗ «14-я центральная районная поликлиника г. Минска»"
//     department?: string; // Отделение (например, оториноларингологическое)
//   };
//   targetFacility: {
//     name: string; // Например: "РНПЦ оториноларингологии"
//     officeNumber?: string; // Номер кабинета (если указан в талоне)
//   };

//   // 4. Медицинская суть и время визита
//   diagnosisCode?: string; // Код диагноза по МКБ-10 (например, "J35.0")
//   reason: string; // Цель направления (консультация, дообследование, госпитализация)
//   appointmentTime?: Date; // Точная дата и время приема в РНПЦ (если это уже талон на время)

//   // 5. Дополнительные пометки
//   attachedResults?: string[]; // Список приложенных анализов (ОАК, ОАМ, снимки и т.д.)
//   notes?: string; // Особые отметки (например, "по бюджету", "cito / срочно")
// }

//Повторить разницу между классом и интерфейсом
//Union Type (литеральный тип)
//insight - outsight, внутреннее пространство, внешнее пространство
interface LocationData {
  label: string;
  resources: Resource[];
  status: 'insight' | 'outside';
}

interface Staff {
  name: string;
  material: 'ХБ' | 'Синтетика';
}

const brakovanaiaKurtka = ['Karman ne zashit'] as const;
//Белпочта №116 Праспект газеты «Правда» 20, Мінск, Мінская вобласць 220089

interface ShopConfigItem {
  addresses: readonly string[];
  description?: string;
  legalEntity: readonly string[];
}

interface StoreProductItem extends ProductItem {
  address?: string;
  legalEntity?: string;
}

// 1. Единый источник данных (без лишних массивов и дублирования)
const SHOPS_CONFIG = {
  Evroopt: {
    addresses: ['ул. Голубева 14Б', 'ул. Алибегова 13 корп.1-1'],
    legalEntity: ['ООО «Евроторг»'],
  },
  Gippo: {
    addresses: ['ул. Горецкого Максима, 2'],
    legalEntity: ['ИУП «БелВиллесден»'],
  },
  Wildberries: {
    addresses: ['ул. Алибегова 12Б'],
    legalEntity: ['ООО «ИМВБРБ»'],
  },
  Sosedi: {
    addresses: ['ул. Алибегова 12б', 'ул. Щорса, 5'],
    legalEntity: ['ООО "Либретик"'],
  },
  'Fix Price': {
    addresses: ['пр-т "Газеты Правда, 20"', 'ул. Алибегова 15'],
    legalEntity: ['ООО "Фикс Прайс Запад"'],
  },
  Mila: {
    addresses: ['пт-т имени газеты "Правда", 20'],
    legalEntity: ['ООО «Парфюм Трейд»'],
  },
  TransportVoditel: {
    addresses: [],
    legalEntity: [],
  },
  'Papa Doner': {
    addresses: [],
    legalEntity: [],
  },
  Apteka: {
    addresses: [],
    legalEntity: [],
  },
  Hospital: {
    addresses: ['ул. Семашко 10'],
    legalEntity: [],
  },
  Tair: {
    addresses: [],
    legalEntity: [],
  },
  Galamart: {
    addresses: ['ул. Уманская 54'],
    description: 'Розничная сеть магазинов товаров для дома',
    legalEntity: ['ООО "МПР Ритейл"'],
  },
  Green: {
    addresses: ['пр-т Дзержинского 22'],
    legalEntity: ['ООО "ГРИНРОЗНИЦА"'],
  },
  Groshik: {
    addresses: ['пр-т Газеты Правда, 8а'],
    legalEntity: ['ООО ЕВРОТОРГ'],
  },
  Santa: {
    addresses: ['пр-т Газеты Правда 20', 'ул. Слободская 47'],
    legalEntity: [],
  },
  'Dolina Roz': {
    addresses: [],
    legalEntity: [],
  },
  'Mark Formelle': {
    addresses: ['пр-т Дзержинского, 106 ТЦ Магнит'],
    legalEntity: [],
  },
  Belpochta: {
    addresses: ['пр-т Газеты Правда 20'],
    legalEntity: [],
  },
  Ozon: {
    addresses: [],
    legalEntity: [],
  },
  Question: {
    addresses: [],
    legalEntity: [],
  },
  Kiosk: {
    addresses: [],
    legalEntity: [],
  },
  Metro: {
    addresses: [],
    legalEntity: [],
  },
  'Супермаркет А': {
    addresses: [],
    legalEntity: [],
  },
  'Магазин Б': {
    addresses: [],
    legalEntity: [],
  },
} as const satisfies Record<string, ShopConfigItem>;


// type Address = Extract<ShopConfig, { address: string }>['address'];

// 2. Типы выводятся сами — ничего не нужно поддерживать вручную
type Shop = keyof typeof SHOPS_CONFIG;
type ShopConfig = (typeof SHOPS_CONFIG)[Shop];

const BUTTONSTR = ['Show', 'Hide'] as const;

const PRODUCTIONS = ['USA', 'RB'] as const;

//Нелогично
type Category = 'my' | 'mom' | 'dad' | 'uchenica' | 'friend' | 'none';

type Package = 'banka' | 'upakovka';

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

interface Skill {
  name: string;
  category: string;
}

//Надо разобраться со смыслами литеральных типов
interface Resource {
  name?: string;
  money?: Money;
  subtext?: string;
  executor?: Category;
  supplier?: Category;
  reciepieId?: string;
  productIds?: string[];
  type: 'material' | 'immaterial' | 'unique' | 'question' | 'important';
  color?: string;
}

interface ResourceWithCount extends Resource {
  count: number;
}

//Разница между Исполнителем и Ответственным
interface Tax {
  executor: string;
  responsible: string;
  flats: number;
  payment: Money;
}

interface Comment {
  text: string;
  sense?: string;
  author: Category;
}

interface FixType {
  problem: string;
  possibleProblem: string;
  cost?: number;
  possibleCost?: number;
  comments?: Comment[];
}

interface Ingridient {
  name: string;
  description?: string;
  comment?: string;
}

interface Recipe {
  id: string;
  name: string;
  ingredients: Ingridient[];
  productIds?: string[];
  preparationMethod?: string;
  comments?: Comment[];
}

type ScheduleItemStatus = 'completed' | 'paused' | 'error' | 'scheduled' | 'declined' | 'continued';

interface ScheduleItem {
  name: string;
  timeFrom: string;
  timeTo?: string;
  status?: ScheduleItemStatus;
  color?: 'black' | 'red' | 'green' | 'yellow' | 'orange' | 'blue' | 'white';
}

export interface Schedule {
  title: string;
  items: ScheduleItem[];
  description?: Comment[];
}

//#region MVP structure
// 1. Условия срабатывания по погоде
export type WeatherOperator = 'lt' | 'lte' | 'gt' | 'gte'; // <, <=, >, >=
export type WeatherConditionType = 'rain' | 'snow' | 'wind' | 'clear';

export interface WeatherTrigger {
  isEnabled: boolean;
  /** Порог ощущаемой температуры (feels_like) в градусах Цельсия */
  feelsLikeThreshold?: {
    operator: WeatherOperator;
    value: number; // Например: 10 (если < 10°C -> активировать)
  };
  /** Срабатывать при определенных осадках или ветре */
  conditions?: WeatherConditionType[];
  /** Динамический текст подсказки (напр. "Надеть майку ХБ и шапку") */
  outfitHint?: string;
}

// 2. Настройки уведомления перед выходом
export interface HabitReminder {
  isEnabled: boolean;
  /** Время напоминания в формате "HH:mm" (напр. "08:00") */
  time: string;
  /** Дни недели: 0 (Вс) - 6 (Сб) */
  daysOfWeek: number[];
}

export interface HabitRule {
  id: number;
  text: string;
  isImportant?: boolean; // Необязательное поле для выделения критичных правил
}

// 3. Основная модель привычки
export interface Habit {
  id: string;
  title: string; // Например: "Одеться по погоде"
  icon?: string;
  createdAt: string; // ISO дата

  weatherTrigger?: WeatherTrigger;

  reminder?: HabitReminder;

  // Статистика (условные привычки не сбрасывают streak в теплые дни)
  streak: {
    current: number;
    best: number;
  };

  rules: HabitRule[];
}

// 4. Состояние привычки на конкретный день (для рендера в списке)
export type DailyHabitStatus =
  | 'pending' // Активна, ждет выполнения
  | 'completed' // Выполнена
  | 'skipped' // Пропущена пользователем
  | 'inactive'; // Скрыта (погода не подошла под триггер)

export interface DailyHabitRecord {
  habitId: string;
  date: string; // "YYYY-MM-DD"
  status: DailyHabitStatus;
  /** Снимок погоды на момент активации (для отображения в карточке) */
  weatherSnapshot?: {
    actualTemp: number;
    feelsLike: number;
    condition: WeatherConditionType;
  };
}
//#endregion

//Есть налог на собственность
//Если пройдёшь экзамен Сатурна

//Есть стаж, нету стажа
//Опять ошибка, Юпитер в Рыбах всё время проигрывает Юпитеру в Раке

@Component({
  imports: [
    FormsModule,
    RouterOutlet,
    HighlightPipe,
    KeyValuePipe,
    NgTemplateOutlet,
    ScheduleCardComponent,
    PurchaseListComponent,
    DecimalPipe,
    ExpenseReceiptComponent,
    DailyMenuSampleComponent,
    TooltipDirective,
    StatusBadgeComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
//Как только монолит превысит 500 строк кода, мы разделяем монолит на 3 класса
export class App implements OnInit {
  private document = inject(DOCUMENT);

  protected readonly conturState = inject(ConturStateService);

  protected readonly hospitalHighlightRules = HOSPITAL_HIGHLIGHT_RULES;
  protected readonly itHighlightRules = IT_HIGHLIGHT_RULES;
  protected readonly reciepieHighlightRules = RECIEPIE_HIGHLIGHT_RULES;

  protected readonly title = signal('Contur');

  private readonly STORAGE_KEY_2 = 'cash_Belarus_Bank';

  public value1!: number | null;
  public value2!: number | null;
  public value3!: number | null;

  public isVisible: boolean = false;
  public ButtonStr: string = BUTTONSTR[0];

  public isDisabled: boolean = true;

  //Инкапсуляция, объект перерисовывает template каждый раз
  //Money - не поклоняйся золотому ТЕЛЬЦУ
  //разница между ngOnInit и signalqqqwqwqqwqwqwqwqwqwqwqwqwqwqwqwqqqqqqqqqqqqqqqqqqqq
  private cashBelarusBank: Money = { cash: 636.28, currency: 'BY' };

  isDarkTheme = true;

  // Срабатывает автоматически при инициализации компонента
  ngOnInit(): void {
    // this.setMoney(this.cashBelarusBank.cash);
    this.applyTheme();
    this.updateSavedMonthsList();
    this.loadFromStorage2();
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    this.applyTheme();
  }

  private applyTheme(): void {
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }

  public saveToStorage2() {
    const localStorage = this.document.defaultView?.localStorage;
    localStorage!.setItem(this.STORAGE_KEY_2, JSON.stringify(this.cashBelarusBank));
    this.isDisabled = !this.isDisabled;
  }

  public setMoney(amount: number | null) {
    const localStorage = this.document.defaultView?.localStorage;
    if (amount) {
      localStorage!.setItem(this.STORAGE_KEY_2, JSON.stringify({ cash: amount, currence: 'BY' }));
      this.loadFromStorage2();
    }
    this.value3 = null;
  }

  //Жизнненные циклы компонента
  public loadFromStorage2() {
    const data = localStorage.getItem(this.STORAGE_KEY_2);
    if (data) {
      this.cashBelarusBank = JSON.parse(data);
    }
  }

  //Проверить, будет ли это работать? toFixed(2) - работа со строками , Math.round() - Работа с числами позже
  public get Money(): Money {
    return {
      cash: Number(this.cashBelarusBank.cash.toFixed(2)),
      currency: this.cashBelarusBank.currency,
    };
  }

  public ShowHide() {
    if (this.isVisible === true) {
      this.ButtonStr = BUTTONSTR[0];
    } else {
      this.ButtonStr = BUTTONSTR[1];
    }
    this.isVisible = !this.isVisible;
  }

  public AddCash(amount: number | null) {
    this.cashBelarusBank.cash += Number(amount?.toFixed(2));
    this.value1 = null;
    this.isDisabled = !this.isDisabled;
  }

  public GetCash(amount: number | null) {
    this.cashBelarusBank.cash -= Number(amount?.toFixed(2));
    this.value2 = null;
    this.isDisabled = !this.isDisabled;
  }

  //Пароль от домофона
  private password: string = '3179';

  //#region Home
  //Повторить что такое инкапсуляция
  //Разницу между материалом и тактическим преимуществом куда деть?
  //В башнях люди не живут, в башнях люди работают
  //В чём разница между Set и Map
  public findDuplicates(arr: Resource[]): Set<ResourceWithCount> {
    const countsMap = new Map<string, ResourceWithCount>();

    for (const item of arr) {
      const existing = countsMap.get(item.name!);

      if (existing) {
        existing.count += 1;
      } else {
        countsMap.set(item.name!, { ...item, count: 1 });
      }
    }

    const duplicatesSet = new Set<ResourceWithCount>();

    for (const resource of countsMap.values()) {
      if (resource.count > 1) {
        duplicatesSet.add(resource);
      }
    }

    return duplicatesSet;
  }

  public getProductsByIds(ids: string[] | undefined) {
    if (!ids) {
      return [];
    }

    return ids
      .map((id) => this.rawProducts.find((product) => product.id === id))
      .filter((product): product is ProductItem => product !== undefined);
  }

  //!Вот тут то мы и переходим к развитию проекта на GITHUB (было, стало) ТОЧНО заливаю в приватный репозиторий
  public locationResources: Record<string, LocationData> = {
    fromKitchen: {
      label: 'С кухни',
      resources: [
        { name: 'Стул', type: 'material' },
        { name: 'Бутерброд', type: 'material' },
        { name: 'Сырники', type: 'material' },
        { name: 'Сырник', type: 'material' },
        { name: 'Возможность к действию', type: 'immaterial' },
        { name: 'История про кино', type: 'immaterial' },
        { name: 'История про мою зависимость, игра в шахматы', type: 'immaterial' },
        { name: 'От мамы, демонстрация букета цветов', type: 'immaterial' },
        { name: 'Воспоминания', type: 'immaterial' },
        { name: 'Воспоминания', type: 'immaterial' },
        { name: 'Шоколадные вафли', type: 'immaterial' },
        { name: 'Разговор с отцом', type: 'immaterial' },
        {
          name: 'Разговор с отцом',
          subtext:
            'Нектар дал много энергии, поэтому эту энергию можно было использовать для решения задач',
          type: 'immaterial',
        },
        { name: 'Картошка', type: 'material' },
        { name: 'Форель', type: 'material' },
        { name: 'История про Таля', type: 'immaterial' },
        { name: 'Каша', type: 'material' },
        { name: 'Бутерброд с маслом', type: 'material' },
        { name: 'Информация про протез ноги', type: 'immaterial' },
        { name: 'Стул', type: 'material' },
        { name: 'Две шутки без контекста', type: 'immaterial' },
        {
          name: 'Информация',
          subtext: 'Билеты по 1.15 действительны до 25 декабря',
          type: 'immaterial',
        },
        {
          name: 'Суп',
          subtext: 'В столовой такого супа не будет, там всё из банок',
          type: 'material',
        },
        {
          name: 'Рис',
          subtext: 'Можно ли было обойтись лишь своими мыслями',
          type: 'immaterial',
        },
        {
          name: 'Шоколад для мозга',
          subtext: 'Думай что говоришь',
          type: 'material',
        },
        {
          name: 'Сырники',
          type: 'material',
        },
        {
          name: 'Рассуждение про хлеб',
          subtext: 'Отец приводит примеры исходя из моих действий',
          type: 'immaterial',
        },
        {
          name: 'Мамина шутка, про 50$, отданных Илоне',
          subtext: 'Моя обида, хочу признания',
          type: 'immaterial',
        },
        {
          name: 'Сырники',
          subtext: 'Были лишнеми',
          type: 'material',
        },
        {
          name: 'Таблетки с разным составом Магний B6',
          subtext: '2 банки, одна сверху, другая снизу',
          type: 'immaterial',
        },
        {
          name: 'Макароны с сыром',
          subtext: 'Проволялся в грезах с 9:30 до 10:20, Ошибка, план нарушен',
          type: 'material',
        },
        {
          name: 'Сыр',
          type: 'material',
        },
        {
          name: 'Информация про свертываемость крови',
          subtext: 'Вата для того, чтобы не испачкаться, сворачиваемость крови на воздухе',
          type: 'important',
        },
        {
          name: 'Сырники',
          subtext: 'Спасибо папе, спасибо маме за купленный творог',
          executor: 'dad',
          supplier: 'mom',
          type: 'material',
        },
        {
          name: 'Овсяная каша',
          subtext:
            'Можно заварить в горшке, чтобы она была более вкусной. Накрывай крышкой, чтобы быстрее приготовилось. Молекулярная кухня',
          type: 'material',
        },
        {
          name: 'Овсяная каша',
          subtext:
            'Можно заварить в горшке, чтобы она была более вкусной. Накрывай крышкой, чтобы быстрее приготовилось. Молекулярная кухня',
          productIds: ['cashaColos2'],
          type: 'material',
        },
        {
          name: 'Гранатовый сок',
          subtext:
            'Гемоглобин. Касательно пищи, она вся вышла. Вопрос в том что усвоилось. Макароны 2 вида',
          type: 'material',
        },
        {
          name: 'Сырники',
          subtext: 'Информация, ложка столовая сахара',
          type: 'material',
        },
        {
          name: 'История про бабушку, "не судите, да не судимы будите"',
          subtext: 'Убежденность в собственной правоте, а скилы то где?',
          type: 'immaterial',
        },
        {
          name: 'Бутерброд',
          subtext: 'Хлеб с маслом и кетчупом',
          productIds: ['masloBellakt', 'hlebPolevoi'],
          type: 'material',
        },
        {
          name: 'Макароны',
          subtext: 'узнать состав и написать',
          productIds: ['makaroniZdorovoeMenu'],
          type: 'material',
        },
        {
          name: 'История',
          subtext: 'Отец был на похоронах, прилетели из Куйбышева в Минск',
          type: 'immaterial',
        },
        {
          name: 'Сырники',
          type: 'material',
        },
        {
          name: 'Шиповник',
          subtext: '',
          type: 'material',
        },
        {
          name: 'Информация',
          subtext: 'Шиповник и витамин C, разница между Шиповником и облепихой',
          type: 'immaterial',
        },
        {
          name: 'Макароны с кетчупом',
          subtext: 'Потерял ощущение продвижения',
          productIds: ['ketchupHainc', 'makaroniZdorovoeMenu'],
          type: 'material',
        },
        {
          name: '2 сэндвича с кетчупом',
          subtext: 'не фокусируйся на детали',
          type: 'material',
        },
        {
          name: 'Вафля черноморская',
          type: 'material',
        },
        {
          name: 'Стакан воды',
          type: 'material',
        },
        {
          name: 'Разговор с мамой',
          subtext: 'Я не ошибка!',
          type: 'immaterial',
        },
        {
          name: 'Каша овсяная Колос с 2 ложками сахара',
          subtext: 'Масло делает кашу легко усваемой',
          type: 'material',
        },
        {
          name: 'Бутерброд',
          subtext: 'Масло не запивай водой',
          type: 'material',
        },
        {
          reciepieId: 'supDomashniySoliony',
          subtext: 'Добавил, что был чёрный перец',
          type: 'material',
        },
        {
          name: 'Макароны',
          subtext: 'с маслом топленым',
          type: 'material',
        },
        {
          name: 'Чай',
          subtext: 'какой был чай черный или зеленый?',
          type: 'material',
        },
        {
          name: 'Сырники',
          subtext: 'Сегодня творог был нужный, Минская марка 9%, Groshik',
          type: 'material',
        },
        {
          name: 'Фосолевый суп',
          subtext: 'Откуда соль берётся на севере? (пельмени и рыба)',
          type: 'material',
        },
        {
          name: 'Мысль',
          subtext: 'Гранат и дерево (дерево можно испортить), используется кирамика',
          type: 'immaterial',
        },
        {
          name: 'Информвция',
          subtext:
            'Кожа это слоёный пирог: (распариваешь кожу и снимаешь верхний слой щёткой, сода как мягкий скраб)',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext:
            'Вентиляция на Алибегова, все уходит в вытяжку при открытии форточек, если дверь открыта, воздух выходит и туда',
          type: 'immaterial',
        },
        {
          name: 'Инструкция',
          subtext:
            'Способ получения заказа, когда можно удостовериться, что товар внутри соответсвует',
          type: 'immaterial',
        },
        {
          name: 'Рис',
          subtext:
            'Мамин рис в обмен на информацию о астрологе, который описал значения позиций планет и аспектов между ними',
          type: 'material',
        },
        {
          name: 'Информация',
          subtext:
            'В 1492 году евреев изгнали из Испании, до Екатерины II действовали указы о высылке евреев и запрете их въезда,' +
            'а в России Екатерина II Великая 1764 впервые получила многочисленное еврейское население',
          type: 'immaterial',
        },
        //Стикеры и инструкция, а самостоятельно (получил помощь)? Спасибо, спасибо
        //Добавить связи через UI, чтобы не нужно было каждый раз добавлять в коде
      ],
      status: 'insight',
    },
    toKitchen: {
      label: 'На кюхню',
      resources: [
        {
          name: 'Сарказм про книжки и фильмы',
          subtext: 'Но вины в этом больше нету',
          type: 'unique',
        },
        {
          name: 'Лилит',
          subtext: 'Искушение в том, чтобы признан был авторитет, но я сублимирую в творчество',
          type: 'unique',
        },
        {
          name: 'Информация про то как была сделана коагулограмма',
          type: 'immaterial',
        },
        {
          name: 'Моё присутствие',
          type: 'unique',
        },
        {
          name: 'Спасибо',
          supplier: 'dad',
          executor: 'my',
          type: 'unique',
        },
        {
          name: 'Кусочек Хлеба',
          subtext: 'Могу поделиться, продолжаю работать с приложением',
          type: 'material',
        },
        {
          name: 'Информация',
          subtext: 'Назвал Ивана Ваней, называли Иоан',
          type: 'immaterial',
        },
      ],
      status: 'insight',
    },
    //Неразбериха в переменных определяется типом unique
    //Помощь должна быть осязаемая, не забывай про быт
    fromRoom: {
      label: 'С маминой комнаты',
      resources: [
        { name: 'Уборка по комнате', type: 'unique' },
        { name: 'Чувство вины', type: 'immaterial' },
        { name: 'Шутка с сарказмом', type: 'immaterial' },
        { name: 'Вспыльчивость', type: 'immaterial' },
        {
          name: 'Сарказм, когда мама уходит типо в интелект, на на самом деле человек не понимает',
          subtext: 'Мама защищается: ты у меня никогда не выиграешь',
          type: 'immaterial',
        },
        {
          name: 'Мысль',
          subtext: 'Не забудь, что голова должна высохнуть',
          type: 'immaterial',
        },
        {
          name: 'Мысль',
          subtext: 'Хлеб с маслом водой не запивай',
          type: 'immaterial',
        },
        {
          name: 'Принести стул',
          executor: 'my',
          type: 'material',
        },
        {
          name: 'Мысль',
          subtext: 'Путаница, любовь и дружба',
          type: 'immaterial',
        },
        {
          name: 'Дыхательная практика',
          subtext: 'Одежда была мокрая',
          type: 'immaterial',
        },
        {
          money: { cash: 10, currency: 'BY' },
          subtext: 'Деньги стоили конфликта',
          type: 'material',
        },
        {
          name: 'Стикеры',
          subtext: 'Не смог записать код полученного товара', //фильм "Поймай меня, если сможешь"
          type: 'material',
        },
        {
          name: 'Информация',
          subtext: 'В СтатусБанк обмен валют самый выгодный курс',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Сок открытый от 0 до 6 C(градусов) начинает портиться',
          type: 'immaterial',
        },
      ],
      status: 'insight',
    },
    toRoom: {
      label: 'На кухню',
      resources: [
        {
          name: 'Наушники',
          type: 'material',
        },
        {
          name: 'История про шахматы',
          type: 'immaterial',
        },
        {
          name: 'Интерес к тому что в холодильнике',
          type: 'immaterial',
        },
        {
          name: 'Стояк',
          type: 'unique',
        },
        {
          name: 'Небольшое чувство вины',
          type: 'immaterial',
        },
        {
          name: 'Сон',
          type: 'immaterial',
        },
        {
          name: 'Фантазии',
          type: 'immaterial',
        },
        {
          name: 'Возможность продолжать',
          type: 'immaterial',
        },
        { name: 'Повторение теории', type: 'immaterial' },
        { name: 'Выход из хождения туда сюда', type: 'immaterial' },
        { name: 'Быт', type: 'unique' },
        { name: 'Информация про протез ноги', type: 'immaterial' },
        { name: 'Принести стул', executor: 'my', type: 'material' },
        { name: 'Шахматное обсуждение', type: 'immaterial' },
        {
          name: 'Мама это друг) Опять сильная фокусировка на деталях, не вижу целого',
          type: 'immaterial',
        },
        {
          name: 'Указание',
          subtext: 'Не забывай про быт',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'астролог Василиса Вишнева',
          executor: 'my',
          supplier: 'dad',
          type: 'immaterial',
        },
        //Лилит во 2 доме, весы, не хвастаться собственной исключительностью
        {
          name: 'Информация',
          subtext: 'Чтобы получить, нужно замедлиться',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Решать проблемы по жизни - это часть игрового набора',
          executor: 'dad',
          supplier: 'my',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Зимой ремонт никто не делает',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Поправить нос без денег',
          type: 'immaterial',
        },
        {
          name: 'Возможность',
          subtext: 'Встать с кровати и действовать далее',
          type: 'immaterial',
        },
        {
          name: 'Проявление эмоций',
          subtext: 'Свои эмоции проявлять нормально', // Триггер
          type: 'immaterial',
        },
        {
          name: 'Возможность',
          subtext: 'Встать с кровати и действовать далее',
          executor: 'my',
          supplier: 'dad',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Заказ был отменен, т.к. код не совпал',
          type: 'immaterial',
        },
      ],
      status: 'insight',
    },
    toStreet: {
      label: 'На улицу',
      resources: [
        { name: 'Мамин туалет', type: 'immaterial' },
        { name: 'Сырники', type: 'material' },
        { name: 'Шутки', type: 'immaterial' },
        { name: '2 рубля на Воду', type: 'material' },
        { name: 'Сходить покурить', type: 'unique' },
        { name: 'Шутки', type: 'immaterial' },
        { name: 'Шутки', type: 'immaterial' },
        { name: 'Мой туалет', subtext: 'бывают моменты', type: 'important' },
        {
          name: 'Шутка',
          subtext: 'Чтобы посмеяться вместе, разрядить обстановку',
          type: 'important',
        },
        {
          name: 'Сарказм',
          subtext:
            'Буквальные слова противоречат тому, что думает человек на самом деле. Что мне интересно?',
          type: 'important',
        },
      ],
      status: 'outside',
    },
    fromStreet: {
      label: 'С улицы',
      resources: [
        {
          name: 'Папино напряженное настроение по поводу очередного письма от MedLife',
          type: 'immaterial',
        },
        {
          name: 'Возвышенные помыслы, хотя я просто покурил',
          type: 'unique',
        },
        {
          name: 'Не волнуйтесь, вы красивая, просто потому, что вы красивая',
          type: 'unique',
        },
        {
          name: 'Поход в кофе-бар за 10 рублей (подарок от мамы)',
          type: 'immaterial',
        },
        {
          name: 'Информация',
          subtext: 'Нейропсихолог, безоплатно есть',
          type: 'immaterial',
        },
      ],
      status: 'outside',
    },
    fromSocialNetwork: {
      label: 'Получаю от социума',
      resources: [
        { name: 'Идея разделения', type: 'unique' }, //Распределял по блокам, [утро 2 часа я делаю вот это] упор на действия
      ],
      status: 'outside',
    },
    toSocialNetwork: {
      label: 'Отдаю социуму',
      resources: [{ name: 'Schedule Sunday Screenshot', type: 'unique' }],
      status: 'outside',
    },
  };

  public clear() {
    this.locationResources = {};
  }
  //#endregion

  //#region Evroopt

  //1.20 Bileti на общественном транспорте (1.20 в киоске напротив - 'наискосок' Таира)
  protected demo_Products: ProductItem[] = [
    {
      id: '4810814002031',
      name: 'Товар категория А (базовый)',
      category: 'my',
      price: 1.86,
      count: 1,
      shop: ['Супермаркет А'],
    },
    {
      id: '4810074007883',
      name: 'Продукт питания №1, 500 г',
      category: 'my',
      price: 2.06,
      count: 2,
      shop: ['Магазин Б'],
    },
    {
      id: '4605496007630',
      name: 'Напиток безалкогольный, 1 л',
      category: 'my',
      price: 1.39,
      count: 1,
      shop: ['Магазин Б'],
    },
    {
      id: '4811040139737',
      name: 'Хозяйственный товар №4',
      category: 'my',
      price: 5.09,
      count: 1,
      shop: ['Супермаркет А'],
    },
    {
      id: '4810107002137',
      name: 'Канцелярская принадлежность',
      category: 'my',
      price: 4.69,
      count: 1,
      shop: ['Супермаркет А'],
    },
    {
      id: 'QuestionMark',
      name: 'Молочный продукт, 200 г',
      category: 'my',
      price: 3.69,
      count: 1,
      shop: ['Магазин Б'],
    },
    {
      id: 'QuestionMark',
      name: 'Выпечка стандартная, 300 г',
      category: 'my',
      price: 2.25,
      count: 2,
      shop: ['Магазин Б'],
    },
    {
      id: '927-002',
      name: 'Специи и приправы, 50 г',
      category: 'my',
      price: 1.99,
      count: 1,
      shop: ['Супермаркет А'],
    },
  ];

  //Переписать разделение логики на два варианта
  //Трекер личных трат, который автоматически определяет категорию покупки по адресу или юрлицу из выписки
  protected rawProducts: ProductItem[] = [
    {
      id: '2094258',
      name: 'Сосиски "СЛИВОЧНЫЕ"',
      category: 'dad',
      price: 4.98,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: '1008934',
      name: 'Творог "МИНСКАЯ МАРКА"(пл,5%)180г',
      category: 'dad',
      price: 1.79,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: '717455',
      name: 'ВАФЛИ "ЧЕРНОМОРСКИЕ ТОП"',
      category: 'dad',
      price: 1.15,
      count: 4,
      shop: ['Evroopt'],
    },
    {
      id: '1961311',
      name: 'Хлеб "ВОДАР"(светлый, у/н)МХПА',
      category: 'dad',
      price: 1.34,
      count: 4,
      shop: ['Evroopt'],
    },
    {
      id: '4810940004954',
      name: 'МАСЛО СЛ/СЛ.МИНСКАЯ МАРКА 72.5% 180Г',
      category: 'dad',
      price: 4.73,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810814002031',
      name: 'КАША КОЛОС 400Г',
      category: 'my',
      price: 1.86,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810814002031',
      name: 'КАША КОЛОС 400Г',
      category: 'my',
      price: 1.69,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: '4810074007883',
      name: 'ВОДА ПИТ.МИНСКАЯ ПРИРОДНАЯ',
      category: 'my',
      price: 2.06,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: '4605496007630',
      name: 'ВЕРМИШЕЛЬ Б/ПР. РОЛЛТОН СЫР/БЕКОН 60Г',
      category: 'my',
      price: 1.39,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810067087007',
      name: 'ВАФЛИ СПАРТАК ЧЕРНОМОРСКИЕ Ф/ПАК',
      category: 'my',
      price: 1.39,
      count: 4,
      shop: ['Sosedi'],
    },
    {
      id: '4810067087007',
      name: 'ВАФЛИ СПАРТАК ЧЕРНОМОРСКИЕ Ф/ПАК',
      category: 'dad',
      price: 1.39,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810729019643',
      name: 'МАСЛО СЛ/СЛ.ЯСЬ БЕЛОУС 82.5% 180Г',
      category: 'my',
      price: 4.97,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810112012350',
      name: 'ВОДА ПИТ. ДАРИДА Н/ГАЗ.2.5Л',
      category: 'my',
      price: 2.67,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4811040139737',
      name: 'СОСИСКИ КЛАССИЧЕСКИЕ В/С В/У',
      category: 'my',
      price: 5.09,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4811229012530',
      name: 'ХЛЕБ ФИТНЕС СТРЕ.НАР.УПАК.',
      category: 'my',
      price: 1.7,
      count: 6,
      shop: ['Sosedi'],
    },
    {
      id: '4811180000126',
      name: 'КРУПА РИС ЭКОЛАЙН СЕМЕЙНЫЙ 900Г',
      category: 'my',
      price: 2.96,
      count: 1,
      shop: ['Sosedi']
    },
    {
      id: '4810107002137',
      name: 'МАСЛО СЛ/СЛ.ЗДРАВУШКА 82.5% НЕСОЛ 180Г',
      category: 'my',
      price: 4.69,
      count: 3,
      shop: ['Sosedi'],
    },
    {
      id: '4811518015570',
      name: 'КОЛБАСКИ ОХОТНИЧЬИ М/ПТ К/В В/С 260Г',
      category: 'my',
      price: 4.51,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810448005996',
      name: 'ПОРОШОК СТИР.УМНЫЙ ВЫБОР Д/ЦВЕТНОГО',
      category: 'my',
      price: 2.29,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '98',
      productionQrCodeNumber: '002.0793.081226.0098',
      name: 'Тетрадь A5 80л КЛЕТКА ПРОФ',
      category: 'my',
      price: 1.33,
      cashPrice: 5.03,
      count: 1,
      shop: ['Fix Price'],
    },
    {
      id: '57',
      productionQrCodeNumber: '003.0741.081226.0057',
      name: 'Супер Клей "Кимоно"',
      category: 'my',
      price: 1,
      cardPrice: 1.17, //НДС - 20% (0.17)
      count: 1,
      shop: ['Fix Price'],
    },
    {
      id: '4810451000407',
      name: 'НЕКТАР ДОБРЫЙ МУЛЬТИФРУКТ',
      category: 'my',
      price: 3.69,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4812317007797',
      name: 'Батончик-мюсли Optimus Злаки и кокос 25г',
      category: 'mom',
      price: 1.02,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: '4812933000967',
      name: 'СЛАД.МУЧН.УМНЫЙ ВЫБОР КУРАБЬЕ 500Г',
      category: 'mom',
      price: 3.99,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4680001220025',
      name: 'МАСЛО ПОДС.ЗОЛОТАЯ СЕМЕЧКА РАФ.ДЕЗ. 1Л',
      category: 'mom',
      price: 6.39,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'QuestionMark',
      name: 'Молоко Савушкин ультрапастер 3.1% 1л ТБА',
      category: 'mom',
      price: 3.36,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'QuestionMark',
      name: 'Печенье Слодыч с сорбитом',
      category: 'mom',
      price: 0.99,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'QuestionMark',
      name: 'Вафли Слодыч на фруктозе 100г флоу-пак',
      category: 'mom',
      price: 1.67,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'QuestionMark',
      name: 'Багет Рустик 200 г',
      category: 'mom',
      price: 3.69,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'QuestionMark',
      name: 'Творог ТМ"Бабушкина крынка 7%" 200г флоу-пак',
      category: 'mom',
      price: 2.25,
      count: 2,
      shop: ['Santa'],
    },
    {
      id: '46069337',
      name: 'ИЗД.ФИГУР.ГЛАЗ.ШАМПАНСКОЕ',
      category: 'mom',
      price: 1.06,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4605496007494',
      name: 'ВЕРМИШЕЛЬ Б/ПР.РОЛЛТОН КУРИНАЯ 60Г',
      category: 'mom',
      price: 1.35,
      count: 5,
      shop: ['Sosedi'],
    },
    {
      id: '4811518015570',
      name: 'КОЛБАСКИ ОХОТНИЧЬИ М/ПТ К/В В/С 260Г',
      category: 'mom',
      price: 4.48,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810987131538',
      name: 'Хлеб ВОДАР СВЕТЛЫЙ НОВЫЙ 430Г',
      category: 'mom',
      price: 1.37,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810113016715',
      name: 'ПАПРИКА ПРИАНА КОПЧЕНАЯ МОЛОТАЯ 100Г',
      category: 'mom',
      price: 7.92,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810770004483',
      name: 'МАСЛО СЛ/СЛ.ЛЯХОВИЧОК 82.5%',
      category: 'mom',
      price: 5.83,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810268047602',
      name: 'МАСЛО СЛ/СЛ.ЛЯХОВИЧОК 82.5%',
      category: 'mom',
      price: 3.46,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4810319018179',
      name: 'ТВОРОГ МИНСКАЯ МАРКА 5%',
      category: 'mom',
      price: 1.98,
      count: 12,
      shop: ['Sosedi'],
    },
    {
      id: '4810987090446',
      name: 'ХЛЕБ НАРОЧАНСКИЙ КЛ.НАР.ПАК.600Г',
      category: 'mom',
      price: 2.2,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4815037003308',
      name: 'ФАСОЛЬ АЛЬВАДО КРАСНАЯ 500Г',
      category: 'mom',
      price: 5.99,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: '4815037003308',
      name: 'ПАКЕТ МАЙКА СОСЕДИ МАЛЫЙ БИОРАЗЛАГАЕМЫЙ',
      category: 'mom',
      price: 0.59,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4011100091108',
      name: 'БАТОНЧИК ШОК.МАРС 50Г',
      category: 'mom',
      price: 2.98,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '4816058608190',
      name: 'ТОРТ НАПОЛЕОН 370Г',
      category: 'mom',
      price: 7.99,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: '927-002',
      name: 'Мыло туалетное твердое ВЕСНА "Детское" нейтральное',
      category: 'mom',
      price: 1.99,
      count: 1,
      shop: ['Galamart'],
    },
    {
      id: '627-146',
      name: 'Ручка шариковая ClipStudio синяя',
      category: 'mom',
      price: 0.69,
      count: 1,
      shop: ['Galamart'],
    },
    {
      id: '627-171',
      name: 'Ручка шариковая ClipStudio красная',
      category: 'mom',
      price: 0.29,
      count: 1,
      shop: ['Galamart'],
    },
    {
      id: '438-116',
      name: 'Фольга алюминевая tm VETTA, 29см x 10м',
      category: 'mom',
      price: 3.49,
      count: 1,
      shop: ['Galamart'],
    },
    {
      id: '331-538',
      name: 'Майка-топ с широкими лямками, ХБ',
      category: 'mom',
      price: 11.99,
      count: 1,
      shop: ['Galamart'],
    },
    {
      id: '4813435394929',
      name: 'ФУТБОЛКА ЖЕНСКАЯ, мод. 112961, арт. 26-46794П-0',
      category: 'mom',
      price: 39.99,
      count: 1,
      shop: ['Mark Formelle'],
    },
    {
      id: '4813435391508',
      name: 'ФУТБОЛКА МУЖСКАЯ, мод. 111858, арт. 26-6048П-0',
      category: 'mom',
      price: 34.99,
      count: 1,
      shop: ['Mark Formelle'],
    },
    //Пакет полиэт. 30*40 из ПЭНД
    {
      id: '4600999023910',
      name: 'Диски ватные косметические Tippys 150шт',
      category: 'mom',
      price: 6.29,
      count: 1,
      shop: ['Mila'],
    },
    {
      id: '5900095035572',
      name: 'Прокладки гигиенические Cleanic Soft 10шт (день 3*) 10шт',
      category: 'mom',
      price: 4.63,
      count: 1,
      shop: ['Mila'],
    },
    {
      id: '5900095035596',
      name: 'Прокладки гигиенические Cleanic Soft (ночь 4*) 8шт',
      category: 'mom',
      price: 4.63,
      count: 1,
      shop: ['Mila'],
    },
    {
      id: '1961311',
      name: 'Хлеб "ВОДАР"',
      category: 'dad',
      price: 1.29,
      count: 1,
      shop: ['Groshik'],
    },
    {
      id: '1357000',
      name: 'Сметана "БРЕСТ ЛИТОВСКАЯ" (20%, п/ст) 380г',
      category: 'dad',
      price: 3.09,
      count: 1,
      shop: ['Groshik'],
    },
    {
      id: '1961311',
      name: 'Хлеб "ВОДАР"',
      category: 'dad',
      price: 1.31,
      count: 2,
      shop: ['Evroopt'],
    },
    {
      id: '1015611',
      name: 'Творог трад. "МИНСКАЯ МАРКА" (9%, пл) 180г',
      category: 'dad',
      price: 1.99,
      count: 2,
      shop: ['Evroopt'],
    },
    {
      id: '1008933',
      name: 'Творог "СЛАВЯНСКИЙ ТРАДИЦИИ" (2%)ММЗ',
      category: 'dad',
      price: 1.83,
      count: 4,
      shop: ['Evroopt'],
    },
    {
      id: '717455',
      name: 'ВАФЛИ "ЧЕРНОМОРСКИЕ ТОП" (флоу-пак.) 87Г',
      category: 'dad',
      price: 1.15,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: '4810112011230',
      name: 'ВОДА ПИТ.ДАРИДА Н/ГАЗ.5.55Л',
      category: 'dad',
      price: 4.23,
      count: 1,
      shop: ['Evroopt'],
    },
  ];

  enrichedProducts: StoreProductItem[] = this.rawProducts.map((item): StoreProductItem => {
    const primaryShop = item.shop[0];
    const shopInfo: ShopConfigItem | undefined = primaryShop
      ? (SHOPS_CONFIG as Partial<Record<Shop, ShopConfigItem>>)[primaryShop]
      : undefined;

    return {
      ...item,
      address: shopInfo?.addresses[0],
      legalEntity: shopInfo?.legalEntity[0],
    };
  });

  /*
    1. Вы оформили заказ (22 ноября 11:48)
    2. Собираем и готовим к отправке (22 ноября 21:26)
    3. Собрали, скоро поедет к вам (22 ноября 21:34)
    4. Прошёл сортировку (23 ноября 02:45)
    5. Выезжает из сортировочного центра (23 ноября 15:31)
    6. Едет в сортировочный центр (23 ноября 15:32)
    7. Приехал в сортировочный центр (24 ноября 17:24)
    8. Прошёл сортировку (24 ноября 17:39)
    9. Прошёл сортировку (24 ноября 18:02)
    10. Выезжает из сортировочного центра (25 ноября 00:02)
    11. Едет в пункт выдачи (25 ноября 00:03)
    12. Приходите за товаром (25 ноября 09:40) Хранение: до 9 декабря включительно (14 дней)

    Мои мысли: отец не слепой, а слабовидящий
    Мамин комментарий: бизнес (парень 18 лет), раньше зарабатывали 300 рублей, теперь зарабатывают 180 рублей
  */

  //OZON (Размеры: длина 8 см, ширина/толщина около 1,5–2 см)
  protected ozonStaff: ProductItem[] = [
    {
      id: '1604958019', //10
      articul: '400403',
      name: 'Носовые тампоны Merocel',
      //disadvantages
      description: ['без веревочки'],
      category: 'none',
      price: 100.67,
      isPossiblePriceExist: true,
      count: 1,
      production: 'USA',
      shop: ['Ozon'],
    },
  ];

  // (Размеры: длина 4.5 см, ширина/толщина около 1,5–2 см)
  // Преимущества назальных вкладок Миросель
  protected wildberiesStaff: ProductItem[] = [
    {
      id: '10450365', //8
      countNumber: 352,
      articul: '440400',
      name: 'Носовые тампоны Merocel педиатрические',
      category: 'my',
      //advantages
      description: [
        '(гидрофильность): впитывают жидкость и удерживают её',
        'уменьшаются вдвое при сжатии',
        'сохраняют структуру и не расползаются',
        'могут подрезаться',
        'не присыхают к слизистой носа, за счет чего легко и безболезненно извлекаются в отличии от марлевых',
        'встроенная трубка для дыхания и шнурок для извлечения',
        'тампон обычно разрезают вдоль и вставляют в каждую ноздрю по половинке', //Comment ????????????? QuestionMark
      ],
      price: 134.79,
      isPossiblePriceExist: true,
      count: 2,
      production: 'USA',
      productionQrCodeNumber: '37723218318',
      rasprostranitelRBNumber1: '5633852',
      rasprostranitelRBNumber2: '9132',
      shop: ['Wildberries'],
    },
  ];
  //isPossiblePriceExist к маме 2 запроса; 3 запроса;
  //isPossiblePriceExist к отцу 3 запроса; и открытый холодильник :)

  protected belPoshtaStaff: ProductItem[] = [
    {
      id: 'PC351732665BY', //упаковщик ООО "Ты прекрасна"
      countNumber: 1398,
      articul: '27С1018',
      name: 'Пальто женское',
      category: 'mom',
      cashPrice: 335,
      cardPrice: 1,
      count: 1,
      index: 224022,
      production: 'RB', //Частное унитарное предприятие «Эндбьютифри»
      shop: ['Belpochta'],
    },
  ];

  private readonly STORAGE_KEY = 'monthly_expenses_archive';

  public saveToStorage(): void {
    const storage = this.document.defaultView?.localStorage;
    if (!storage) return;

    // Формируем ключ текущего месяца, например '2026-11'
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Получаем уже сохранённые месяцы, чтобы не затереть старые
    const rawArchive = storage.getItem(this.STORAGE_KEY);
    const archive: Record<string, MonthlyExpenseReport> = rawArchive ? JSON.parse(rawArchive) : {};

    // Собираем объект за текущий месяц
    archive[monthKey] = {
      id: monthKey,
      monthLabel: now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
      savedAt: now.toISOString(),
      overallTotal: this.overallTotal,
      totalsByCategory: {
        my: this.getCategoryTotal('my'), // подставьте ваши методы/свойства подсчёта
        mom: this.getCategoryTotal('mom'),
        dad: this.getCategoryTotal('dad'),
      },
      items: this.enrichedProducts,
    };

    storage.setItem(this.STORAGE_KEY, JSON.stringify(archive));
    alert(`Расходы за ${archive[monthKey].monthLabel} сохранены!`);
  }

  // Свойство, в которое положим отчёт для печати (вы отметили его в комментарии на скриншоте)
  public selectedMonthReport: MonthlyExpenseReport | null = null;

  // Список всех сохранённых месяцев для выпадающего списка
  public savedMonths: { id: string; label: string }[] = [];

  // Читаем все ключи из архива, чтобы пользователь мог выбрать месяц
  public updateSavedMonthsList(): void {
    const storage = this.document.defaultView?.localStorage;
    if (!storage) return;

    const rawArchive = storage.getItem(this.STORAGE_KEY);
    if (!rawArchive) return;

    const archive: Record<string, MonthlyExpenseReport> = JSON.parse(rawArchive);
    this.savedMonths = Object.values(archive).map((item) => ({
      id: item.id,
      label: item.monthLabel,
    }));
  }

  // Метод, который вызывается при выборе месяца в списке
  public onSelectMonth(monthKey: string): void {
    if (!monthKey) {
      this.selectedMonthReport = null;
      return;
    }
    // Используем ваш метод со скриншота!
    this.selectedMonthReport = this.loadMonthReport(monthKey);
  }

  // Метод для получения конкретного месяца (понадобится для просмотра и печати)
  //selectedMonthReport
  public loadMonthReport(monthKey: string): MonthlyExpenseReport | null {
    const storage = this.document.defaultView?.localStorage;
    if (!storage) return null;

    const rawArchive = storage.getItem(this.STORAGE_KEY);
    if (!rawArchive) return null;

    const archive: Record<string, MonthlyExpenseReport> = JSON.parse(rawArchive);
    return archive[monthKey] || null;
  }

  //Жизнненные циклы компонента
  public loadFromStorage() {
    const data = localStorage.getItem('shopping_list');
    if (data) {
      this.enrichedProducts = JSON.parse(data);
    }
  }

  activeTab: Category = 'my';

  public demoData: Record<Category, string> = {
    my: 'Пользователь 1',
    mom: 'Пользователь 2',
    dad: 'Пользователь 3',
    uchenica: '',
    friend: '',
    none: '',
  };

  public tabTitles: Record<Category, string> = {
    my: 'Мои покупки',
    mom: 'Мамины покупки',
    dad: 'Папины покупки',
    uchenica: '',
    friend: '',
    none: '',
  };

  // Единый метод фильтрации вместо трёх разных
  getFilteredProducts(category: Category, shop?: Shop): ProductItem[] {
    return this.rawProducts.filter((item) => {
      const matchCategory = item.category === category;
      const matchShop = shop ? item.shop?.includes(shop) : true;
      return matchCategory && matchShop;
    });
  }
  //Повторить передачу по ссылке и передачу по значению
  //get can not have parameters
  getCategoryTotal(category: Category) {
    const products = this.getFilteredProducts(category) || [];

    const total = products.reduce((sum, item) => {
      const price = Number(String(item.price ?? 0).replace(',', '.')) || 0;
      const count = Number(item.count) || 0;

      return sum + price * count;
    }, 0);
    return Math.round(total * 100) / 100;
  }

  // Общая сумма по всем категориям (замена totalSum(null))
  get overallTotal(): number {
    return this.rawProducts.reduce((sum, item) => sum + Number(item.price) * item.count, 0);
  }

  //Это не щтучный товар в дальнейшем надо посчитать за литр
  public costJivayaVoda: number = 0.4; //2

  //Это не штучный товар в дальнейшем надо посчитать за килограмм
  public costGranatSosedi: number = 11.99; //0.348
  public costGranatSosedi2: number = 10.99; //0.426

  public costPhorelGippo: number = 49.99; //0.88 + 0.768
  public costCheaseBrestLitSavier: number = 32.45; //0.234
  public costKapustaCvetnaia: number = 5.99; //0.902
  public costVafliLillipo: number = 8.99; //0.12
  public costHurma: number = 5.99; //0.444

  public costPhasolStruchkovaia: number = 6.69; //0.402

  //Kurica
  public costCiplionokBroilHalial: number = 7.46; //1.631
  public costOkorochiokHalialEvroopt: number = 9.99; //0.57
  public costGrudkaCiplionokDzerginsk: number = 9.89; //0.722
  public costGrudkaHalial: number = 10.59; //0.842
  public costPhileDliaZapicania: number = 20.99; //0.868

  //#region Fruits
  //Apple
  public costAppleSosedi: number = 2.95; //0.596

  //Banana
  public costBanana: number = 4.49; //0.514
  public costBananaSosedi: number = 4.59; //0.274
  public costBananaSanta1kg: number = 4.59; //0.446

  //Orange
  public costOrange: number = 5.99; //0.334
  public costOrangeSpain: number = 7.99; //0.482
  public costMandarin: number = 4.99; //0.238
  public costLimon: number = 6.68; //0.206

  //Klementin
  public costKlementin: number = 7.91; //0.224
  public costKlementinSosedi: number = 8.14; //0.266
  public costKlementinSanta1kg: number = 6.99; //0.118 + 0.162
  public costKlementinGippo: number = 6.99; //0.568

  public costAvokado: number = 12.99; //0.242

  public costKlubnika: number = 8.99; //0.234

  //Kivi
  public costKiviBabochka: number = 6.99; //0.102
  public costKiviSosedi: number = 5.89; //0.138

  public costTomatSlivovidniy: number = 11.39; //0.502
  //#endregion

  //#region Vagetables
  //Luk
  public costLukRepchiatyGz: number = 1.75; //0.234
  public costLukRepchiatyEvroopt: number = 1.65; //0.718
  public costLukRepchiatyGippo: number = 1.45; //0.254
  public costLukRepchiatyRB: number = 1.77; //0.486

  //Morkov
  public costMorkovMitaya: number = 1.99; //0.296 + 0.308
  public costMorkovMitayaEvroopt: number = 1.79; //0.318 + 0.168
  public costMorkovBelarusPHNovickih: number = 1.69; //0.136
  public costMorkovRBGZ: number = 1.41; //0.182
  public costMorkovGZRB: number = 1.29; //0.5

  //Kartofel
  public costKartofelGZSanta: number = 1.11; //0.136
  public costKartofelGZRB: number = 1.09; //0.634
  public costKartofelGZRBSosedi: number = 1.01; //0.642
  public costKartofelGZRBSosedi2: number = 1.02; //0.830
  public costKartofelGZRBEvroopt: number = 1.05; //1.348

  //Perec
  public costPerecKrasniSveg: number = 9.99; //0.096
  public costPerecKrasniy: number = 11.52; //0.164
  public costPerecJeltiy: number = 10.29; //0.168

  //Ogurec
  public costOgurecGladkiy: number = 6.23; //0.33
  public costOgurciSolenieRB: number = 6.75; //0.308
  //#endregion

  //Konfeti
  public costKonfetuArahisovie: number = 19.99; //0.158
  public costKonfetuTMKomunarka: number = 34.99; //0.062

  public costSvininaTaz: number = 10.99; //1.384

  public costRibaPhilePangaciusa: number = 10.99; //1.4
  public costRibaPhileHeka: number = 20.99; //0.642

  protected motherRavenue: number = 0;
  protected anualRavenue: number = 0;
  //#endregion

  //#region SoftSkills HardSkills
  protected readonly SoftSkills = signal<Skill[]>([
    {
      name: 'Устная и письменная речь',
      category: 'Коммуникативные навыки',
    },
    {
      name: 'Критическое мышление',
      category: 'Навыки мышления и решения проблем',
    },
    {
      name: 'Адаптивность и гибкость к изменениям',
      category: 'Самоорганизация и личная эффективность',
    },
    {
      name: 'Управление конфликтами',
      category: 'Лидерские и управленческие качества',
    },
    {
      name: 'Сотрудничество и взаимовыручка',
      category: 'Командная работа',
    },
  ]);

  protected readonly HardSkills = signal<Skill[]>([
    {
      name: 'Устный и письменный перевод, владение уровнями',
      category: 'Иностранные языки',
    },
    {
      name: 'Знание Excel',
      category: 'Работа с данными и аналитика',
    },
    {
      name: 'JS',
      category: 'Программирование',
    },
    {
      name: 'Работа с оборудованием',
      category: 'Инженерия и рабочие специальности',
    },
    {
      name: 'Юриспруденция и бухгалтерия',
      category: 'Знание налогового законодательства, турдового кодекса, ведение бухучета',
    },
  ]);
  //#endregion

  //#region Kitchen Recipies
  protected readonly reciepies: Recipe[] = [
    {
      id: 'sirniki',
      name: 'Сырники',
      ingredients: [
        { name: 'яйцо' },
        { name: '2 ложки муки' },
        { name: 'Столовая ложка сахара' },
        {
          name: '2 пачки творога',
          description: 'Творог БАБУШКИНА КРЫНКА 7%',
          comment: 'Слишком много воды в твороге',
        },
      ],
      productIds: ['saharBeliCrystal', 'tvorogBabushkinaKrinka'],
    },
    {
      id: 'supDomashniy',
      name: 'Суп "Домашний"',
      ingredients: [
        { name: 'Картошка' },
        { name: 'Макароны' },
        { name: 'Морковка' },
        { name: 'Курица' },
        { name: 'Соль' },
        { name: 'Куркума', description: 'Желтый оттенок' },
      ],
    },
    {
      id: 'supDomashniySoliony',
      name: 'Суп "Домашний Соленый"',
      ingredients: [
        { name: 'Картошка' },
        { name: 'Макароны' },
        { name: 'Морковка' },
        { name: 'Курица' },
        { name: 'Соль' },
        { name: 'Перец чёрный' },
        { name: 'Роллтон' },
        { name: 'Куркума', description: 'Желтый оттенок' },
      ],
    },
    {
      id: 'supPhosolevi',
      name: 'Суп "Фасолевый"',
      ingredients: [
        { name: 'Картошка' },
        { name: 'Морковка' },
        { name: 'Курица' },
        { name: 'Рис или перловка' },
        { name: 'Соль' },
        { name: 'Перец чёрный' },
        { name: 'Перец красный' },
        { name: 'Куркума', description: 'Желтый оттенок' },
        { name: 'Молотый чеснок' },
      ],
    },
    {
      id: 'zavtrakKashaOvsianaia',
      name: 'Завтрак "Каша овсяная"',
      ingredients: [
        { name: 'Овсяные хлопья' },
        { name: 'Сахар', description: '2 ложки' },
        { name: 'Масло' },
      ],
    },
    {
      id: 'fruktoviSalat',
      name: 'Фруктовый салат',
      ingredients: [
        { name: 'Яблоко' },
        { name: 'Банан свеж' }, //ему не выбили нос, кровь потекла из носа
        { name: 'Клементин свеж' },
        { name: 'Киви Бабочка' }, //возможны волосы, Vermox
      ],
    },
    {
      id: 'plovGoogleKlassic',
      name: 'Плов Классический',
      ingredients: [
        { name: 'Рис' }, //равные части
        { name: 'Мясо' }, //равные части
        { name: 'Морковь' }, //равные части
        { name: 'Лук' },
        { name: 'Масло' },
        { name: 'Вода' },
        { name: 'Черный перец' },
      ],
      preparationMethod:
        'Обжарка мяса на сильном огне до корочки, добавление лука и моркови (соломкой), тушение (залить горячую воду)',
    },
    {
      id: 'plovMomMy',
      name: 'Плов собственного приготовления',
      ingredients: [
        { name: 'Плов' }, //Варить 40 минут
        { name: 'Топленое масло 20%' }, //Эмульсия (резиновый - плов, если разваренный - каша)
        { name: 'Сосика охотничья копченая' }, //копченая - 1 мин, пленка съедобная
      ],
      preparationMethod: 'Варить плов в соленой воде 25 минут', //Дрожжи, перловая каша промывается водой, долго стоит (грибок)
    },
    {
      id: 'ribaPoDomashnemu',
      name: 'Рыба по "Домашнему"',
      ingredients: [
        { name: 'Форель' },
        { name: 'Картошка' },
        { name: 'Лук' },
        { name: 'Марковка' },
        { name: 'Лимон или лимонная кислота', description: 'Лимона много не бывает, ноябрь' },
      ],
      preparationMethod: 'В духовку, разогретую до 200 градусов, ставим на 30 минут',
    },
    {
      id: 'makaroniDomashnie',
      name: 'Макароны с курицей и морковкой',
      ingredients: [
        { name: 'Макароны 4 злака' },
        { name: 'Морковь' },
        { name: 'Курица' },
        { name: 'Cоль' },
        { name: 'Кари' },
        { name: 'Кетчуп HAINC' },
      ],
      comments: [{ author: 'dad', sense: '', text: 'К мокоронам нужна подливка' }],
    },
    {
      id: 'kolbaskiZapech',
      name: 'Запеченые колбаски с луком и морковью',
      ingredients: [
        { name: 'Колбаски Баварские' }, //Чеснок, петрушка и базилик
        { name: 'Лук, нарезанный кольцами на всю протвень' },
        { name: 'Морковь, потертая' },
        { name: 'Паприка' },
        { name: 'Черный перец' },
        { name: 'Чесночная приправа' },
      ],
      comments: [
        { author: 'dad', sense: 'Всё хорошо, вы просто делаете', text: 'Спросим у заказчика' },
        { author: 'dad', sense: 'Возможно есть рецепт', text: 'На глаз' },
      ],
      preparationMethod: 'Разогреваем духовку до 200 градусов и запекаем на 30 минут',
    },
    {
      id: 'RisNaSkovorode',
      name: 'Рис, приготовленный на сковороде',
      ingredients: [
        { name: 'КРУПА РИС ЭКОЛАЙН СЕМЕЙНЫЙ 200Г' },
        { name: 'Лук репчатый РБ' },
        { name: 'Масло сливочное на сковороду' },
        { name: 'Соль' },
        { name: 'Сосиски Баварские' },
      ],
      comments: [
        { author: 'dad', sense: 'Для рационального использования, если мыть не надо', text: 'Сковородку можно протиреть салфеткой, как во французской кухне' }
      ],
      preparationMethod: 
        'Оставляю рис в воде с солью, вымывается крахмал' +
        'Нарезаю лук' +
        'Разогреваем сковордку на электрической плите, мощностью 9' +
        'Отезаю кусок масла и кладётся на сковородку' +
        'Закидываю нарезанный лук и обжаривается' +  //Можно включить вытяжку
        'Далее закидываю рис и 1 минуту обжаривается' + //Нужно подлить немного воды
        'После наливаю воду в соотношении 1:2 и накрываю крышкой' + //Проверяю через 10 минут не пригарает ли рис на дне, доливаю воду, если надо
        'Нарезаю 2 сосиски баварские и использую микроволновку на 1 минуту',
    }
  ];
  //#endregion

  //#region Hospital and IT
  private medCardNumber: string = '127783';
  private hospitalUchastok: string = '06';

  //Посмотри каким образом считываются штрихкоды с листа

  // protected readonly sortedHospitalItems = computed(() => this.sortTodos(this.items()));
  // protected readonly sortedItItems = computed(() => this.sortTodos(this.itemsIT()));

  // private sortTodos(list: TodoItem[]): TodoItem[] {
  //   return [...list].sort((a, b) => Number(a.status) - Number(b.status));
  // }
  //#endregion

  // Карта следующего статуса
  private readonly nextStatusMap: Record<ScheduleItemStatus, ScheduleItemStatus> = {
    scheduled: 'paused',
    paused: 'completed',
    completed: 'error',
    error: 'continued',
    continued: 'declined',
    declined: 'scheduled',
  };

  onToggleStatus(schedule: Schedule, itemIndex: number): void {
    const item = schedule.items[itemIndex];
    if (!item) return;

    const currentStatus: ScheduleItemStatus = item.status ?? 'scheduled';
    item.status = this.nextStatusMap[currentStatus];
  }

  //#region DailyRoutine и БЫТ
  protected mondaySchedule: Schedule = {
    title: 'Понедельник',
    items: [
      { name: 'Подъем', timeFrom: '08:00', status: 'scheduled' },
      { name: 'Завтрак кашей', timeFrom: '8:05', color: 'green', status: 'scheduled' }, //Каша бывает недоедена, клади на 50 грамм меньше
      {
        name: 'Помыть полы',
        timeFrom: '8:30',
        timeTo: '9:45',
        color: 'green',
        status: 'scheduled',
      },
      {
        name: 'Посмотреть покупку Wildberies, спросить у отца о плане', //Майка ХБ надевай + термобелье + шарф
        timeFrom: '10:00',
        color: 'orange',
        status: 'scheduled',
      },
      {
        name: 'Настольгия',
        timeFrom: '10:40',
        color: 'white',
        status: 'continued',
      },
      {
        name: 'Работа над проектом',
        timeFrom: '10:45',
        timeTo: '12:30',
        color: 'green',
        status: 'scheduled',
      },
      {
        name: 'Обед сырниками',
        timeFrom: '12:35',
        timeTo: '13:20',
        color: 'orange',
        status: 'scheduled',
      },
      {
        name: 'Посмотреть, ответ от ЮрСпектр, откликнуться на вакансию в том же стиле', //Не забывай про лилит в весах во 2 доме (Жить за свой счёт)
        timeFrom: '13:30',
        timeTo: '14:30',
        color: 'orange',
        status: 'scheduled',
      },
      {
        name: 'Обед фасолевый суп',
        timeFrom: '14:35',
        timeTo: '14:50',
        color: 'orange',
        status: 'scheduled',
      },
      {
        name: 'Работа над сохранением расходов в базу',
        timeFrom: '15:00',
        timeTo: '17:00',
        color: 'green',
        status: 'scheduled',
      },
      {
        name: 'Просмотр серии HunterxHunter', //Сок даёт вкус жизни, можно его разбавлять
        timeFrom: '17:10',
        timeTo: '17:30',
        color: 'green',
        status: 'scheduled',
      },
      {
        name: 'Прогулка',
        timeFrom: '17:50',
        timeTo: '18:30',
        color: 'blue',
        status: 'scheduled',
      },
      {
        name: 'Продолжать эксперементировать с резюме "Резюме JS и TS разработчик" и "Шаги отправления Резюме"',
        timeFrom: '20:15',
        timeTo: '20:30',
        color: 'green',
        status: 'paused',
      },
      {
        name: 'Сделать заготовку: (взять проект с GitHub, с помощью AI составить план "Скриншот")',
        timeFrom: '20:30',
        timeTo: '21:00',
        color: 'green',
        status: 'scheduled',
      },
      { name: 'У отца будильник, закапать глаза', timeFrom: '21:00', status: 'scheduled' },
      { name: 'Постирать носки', timeFrom: '22:00', status: 'scheduled' },
    ],
  };

  protected tuesdaySchedule: Schedule = {
    title: 'Вторник',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '8:05', color: 'orange' }, //3 выхода, за хлебом, за водой, за луком, лук добавляется в покупки
      { name: 'Сходить за перловкой, хлебом и водой', timeFrom: '8:30', color: 'green' }, //Сварить перловую кашу с баварскими сосисками
      { name: 'Добавить список продуктов', timeFrom: '8:40', timeTo: '8:50', color: 'orange' },
      { name: 'Начать делать проект WEB.API .NET', timeFrom: '11:40', color: 'yellow' },
      {
        name: 'Можно покушать гранат',
        timeFrom: '11:40',
        timeTo: '12:00',
        color: 'red',
      },

      {
        name: 'Купить клей тюбик для очков', //Добавлен FixPrice, узнал что такое НДС
        timeFrom: '14:40',
        timeTo: '15:10',
        color: 'green',
      },
      {
        name: 'Работа с информацией о производителе Тампонов Wildberies',
        timeFrom: '16:30', //У производителя всегда дешевле // Подумать о подарке для папы
        timeTo: '16:50',
        color: 'orange',
      },
      {
        name: 'Продолжать эксперементировать с резюме "Резюме JS и TS разработчик" и "Шаги отправления Резюме"',
        timeFrom: '17:40',
        timeTo: '19:35',
        color: 'green',
      },
      { name: 'У отца будильник, закапать глаза', timeFrom: '21:00' },
      { name: 'Постирать носки', timeFrom: '22:00' },
    ],
    description: [{ text: 'Не забывай про витамины', author: 'mom' }],
  };

  protected wendsdaySchedule: Schedule = {
    title: 'Среда',
    items: [
      { name: 'Подъем', timeFrom: '06:40' },
      { name: 'Завтрак кашей', timeFrom: '6:45' },
      { name: 'Оставить промываться рис', timeFrom: '6:50' },
      {
        name: 'Купить в соседях баварские сосиски, гранат или гранатовый сок, масло, хлеб',
        timeFrom: '7:00',
        timeTo: '7:40',
      },
      {
        name: 'Приготовление плова из риса и баварских сосисок', //Взял 2 сосиски баварские с рисом у мамы
        timeFrom: '8:50',
        timeTo: '9:40',
      },
      {
        name: 'В телеграмме, работа с маминым резюме',
        timeFrom: '8:00',
        timeTo: '10:30',
      },
      { name: 'Съел сырник, работа с потенциалом', timeFrom: '11:30', timeTo: '11:55' },
      { name: 'Съесть клементин', timeFrom: '12:00', color: 'orange' },
      {
        name: 'Работа над проектом, тема "Сменить цветовую гамму"',
        timeFrom: '12:00',
        timeTo: '14:00',
      },
      {
        name: 'Воспоминания о предках и составление семейного древа',
        timeFrom: '14:00',
        timeTo: '15:00',
        color: 'green',
      },
      { name: 'Обед мокоронами с морковкой и курицей', timeFrom: '17:40', color: 'orange' },
      { name: 'Постирать носки', timeFrom: '22:00' },
    ],
    description: [{ text: 'Не забывай про витамины', author: 'mom' }],
  };

  /*

  Шаг 1. Подготовка перед выходом (сегодня вечером или утром)
  • Возьми документы. Положи в сумку паспорт, направление на операцию (или выписку, где указаны эти тампоны) и бахилы, если в больнице они нужны.

  Шаг 2. Получение заказа на Wildberries

  • Приди в пункт выдачи, назови код и забери тампоны.
  • Сразу проверь упаковку на месте: убедись, что она герметична, не порвана и внутри именно те тампоны нужного размера/типа, которые просил врач. Чек или электронный чек из приложения лучше сохранить на всякий случай.

  Шаг 3. Запись и передача тампонов в больницу

  • Вариант А (если нужна запись через регистратуру): позвони в регистратуру больницы или подойди туда лично, скажи: «Мне нужно попасть к отоларингологу в 161 кабинет, чтобы передать тампоны для предстоящей операции, как это лучше сделать?». Сотрудники подскажут, нужен ли талон или врач примет между пациентами.
  • Вариант Б (если можно подойти напрямую): приди в часы приема 161-го кабинета, аккуратно постучи в перерыве между пациентами (или уточни у медсестры), объясни, что принес тампоны для своей операции, и спроси, кому и когда их лучше отдать — прямо сейчас или в день госпитализации.
  (Примечание: иногда в больницах расходники просят приносить непосредственно в день самой операции, а не заранее — уточнение в регистратуре или у медсестры сэкономит тебе лишнюю поездку).

  • Куда звонить: в общую справочную службу 4-й ГКБ по номеру +375 (17) 242-36-60 (работает ежедневно с 08:00 до 20:00).
  • Что спросить: можно задать короткий прямой вопрос без лишних подробностей:
  «Здравствуйте. Подскажите, пожалуйста, где находится 161-й кабинет (ЛОР-отделение №2) и нужен ли предварительный талон или направление, если нужно подойти к врачу по вопросу расходников перед операцией?»

  */

  protected thundaySchedule: Schedule = {
    title: 'Четверг',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '08:05' },
      {
        name: 'Позвонить Виолетте насчёт Wildberries',
        timeFrom: '10:30',
      },
      {
        name: 'Сходить за водой 80 копеек 2 литра',
        timeFrom: '11:30',
        timeTo: '12:00',
        color: 'blue',
      },
      {
        name: 'Проанализировать диалог с Марком и Алесем, идея разницы forward и reply (своё объяснение)', // forward, способ отдать своё же, продублировать свой ресурс или использовать ресурс другого, если возникают вопросы (перенаправить)
        timeFrom: '12:15', // reply, продублировать для себя, чтобы ответить на задаваемый мне конкретно вопрос
        color: 'green',
      },
      {
        name: 'Записаться на дату перед новым годом в шахматный кофе-бар "Peshka", спланировать дату, пригласил Алеся', // 3 вопроса shop
        timeFrom: '12:30',
        color: 'green',
      },
      { name: 'Перед обедом фруктовый салат', timeFrom: '14:30', color: 'orange' },
      {
        name: 'Помыть Rox после салата, выписать рецепт фруктового салата',
        timeFrom: '17:10',
        color: 'red',
      },
      { name: 'Обед мокоронами с морковкой и курицей', timeFrom: '17:40', color: 'orange' },
      { name: 'Туалет', timeFrom: '17:55', timeTo: '18:00', color: 'white' },
      { name: 'Опрос RebotaTUTBY', timeFrom: '18:03', timeTo: '18:10', color: 'orange' },
      { name: 'Brain storm с Пашей "Прошлое"', timeFrom: '9:40', timeTo: '19:40', color: 'blue' },
      {
        name: 'Поделиться впечатлениями от похода в шахматы, добавить пункты касательно быта',
        timeFrom: '',
        color: 'orange',
      }, //alt + shift + f (выравнивание, как привычка)
      { name: 'Постирать носки', timeFrom: '22:27', timeTo: '22:37', color: 'white' },
    ],
    description: [
      {
        text: 'Узнал что в шиповнике много витамина C. Возможно поможет перед операцией',
        author: 'my',
      },
      {
        text: 'Можно просто понаблюдать',
        sense: 'Либо глисты - vermox, либо волос, либо привычка - понаблюдать',
        author: 'mom',
      },
      {
        text: 'Wildberries, все, что касается курьерской службы, обработка заказов',
        sense: 'Оплачивается через РРБ банк',
        author: 'my',
      },
    ],
  };

  protected fridaySchedule: Schedule = {
    title: 'Пятница',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '08:05' }, //овсяная
      { name: 'Пойти в соседи за кашей, маслом и хлебом, вода для питья', timeFrom: '09:00' }, //Стоит добавить в покупки перловку и соль
      { name: '2 завтрак', timeFrom: '11:20', timeTo: '11:44' }, //плов собственного приготовления productId: ['colbaskyOhotn', 'momIngredientPerlovka', 'masloToplenoe']
      { name: 'Медитация', timeFrom: '11:50', timeTo: '12:05' },
      { name: 'Работать над резюме JS, TS разработчик', timeFrom: '12:10', timeTo: '13:10' },
      {
        name: 'Приготовить обед "Сырники Сладкие (с сахаром)"',
        timeFrom: '13:30',
        timeTo: '14:10',
      },
      {
        name: 'Продолжение работы с Шедеврум, создать картинку, в соответствии с действительностью, работа с AI',
        timeFrom: '17:40',
        timeTo: '18:23',
      }, //Incredibles(2004) партия с void_Sai34; -> Милый дом (6 серия)
      {
        name: 'Проанализировать, последний комментарий Алеся и дать ответ',
        timeFrom: '18:30',
        timeTo: '18:40',
      },
      {
        name: 'Зарядка для тонуса мышц',
        timeFrom: '18:50',
        timeTo: '19:00',
      },
    ],
    description: [
      {
        text: 'В понедельник вернуться за анализом на ВИЧ',
        sense: 'Операция 3-4 уровней',
        author: 'my',
      },
      {
        text: 'Магния много не бывает',
        sense: 'нарушение пропорций',
        author: 'mom',
      },
      {
        text: 'Кафе-бар Пешка',
        sense: 'Девы помнят детально их события долгое время',
        author: 'my',
      },
      {
        text: 'Возможность 11.12.2026',
        sense: 'ЮрСпектр, HR-бизнес партнер, звонок из Беларуси, звонок из Испании',
        author: 'my',
      },
    ],
  };

  protected suturdaySchedule: Schedule = {
    title: 'Суббота (выходной)',
    items: [
      {
        name: 'Подъем',
        timeFrom: '09:30',
        timeTo: '',
        color: 'black',
      },
      {
        name: 'Завтрак кашей',
        timeFrom: '09:40',
        color: 'black',
      },
      {
        name: 'Разменять деньги на монеты по 20 копеек для воды', //Беларусьбанк, там меняются банкноты на копейки "Обменно валютные операции"
        timeFrom: '10:00',
        color: 'green',
      },
      {
        name: 'Купить хлеб, вафли черноморские, сосиски баварские', //масло, питьевую воду, сахар, стиральный порошок
        timeFrom: '10:30',
        timeTo: '11:00',
        color: 'green',
      },
      { name: 'Стирка трусов', timeFrom: '11:30', timeTo: '11:35', color: 'white' },
      {
        name: 'Спросить у Марка про его самочувствие',
        timeFrom: '11:00',
        timeTo: '12:07',
        color: 'green',
      },
      { name: 'Обед сырниками', timeFrom: '12:55', timeTo: '13:07', color: 'orange' },
      { name: 'Работа над проектом', timeFrom: '13:30', timeTo: '15:20', color: 'yellow' },
      {
        name: 'Обед, плов из перловки и томатная паста', //Помой за собой Кастрюлю и тарелку
        timeFrom: '15:30',
        timeTo: '15:40',
        color: 'orange',
      },
      {
        name: 'Тихий час',
        timeFrom: '16:00',
        timeTo: '17:50',
        color: 'white',
      },
      { name: 'Постирать носки', timeFrom: '22:00' },
    ],
    description: [
      {
        text: 'Сегодня приехала на алибегова Виолетта',
        sense: 'С днем рождения, желаю тебе достижений в тех делах, которые для тебя важны',
        author: 'my',
      },
      {
        text: 'Напоминание',
        sense: 'Масло водой не запивают', //Эмульсия
        author: 'my',
      },
    ],
  };

  //not timeLimits
  protected sundaySchedule: Schedule = {
    title: 'Воскресенье',
    items: [
      { name: 'Подъем', timeFrom: '09:30' },
      { name: 'Завтрак кашей', timeFrom: '9:35' },
      { name: 'Пополнить бутль воды', timeFrom: '9:40' },
      { name: 'Снять деньги в терминале Беларусьбанка', timeFrom: '9:45', color: 'red' }, //30 рублей снять для оплаты квартиры
      { name: 'Побриться', timeFrom: '10:20' }, //Используешь и триммер и бритву с пеной для бритья
      {
        name: 'Заказал носовые томпоны Medtronic в WildBerries', //
        timeFrom: '11:00',
        color: 'green',
      },
      {
        name: 'Нектар мультифрукт, даёт много энергии, которую надо реализовавыть', //Зимой этот эффект не так эффективен, сжигаешь сразу много калорий
        timeFrom: '13:00',
        color: 'orange',
        status: 'continued',
      },
      {
        name: 'Работа на проектом Contur',
        timeFrom: '15:00',
        timeTo: '19:00',
        color: 'green',
      },
      {
        name: 'Прочитать про разницу между Input и input в Angular',
        timeFrom: '15:40',
        color: 'red',
      },
      {
        name: 'Сделать дыхательную практику',
        timeFrom: '17:40',
        color: 'green',
      },
      {
        name: 'Сварить плов (получилась каша с сосисками)',
        timeFrom: '18:00',
        timeTo: '18:40',
        color: 'orange',
      },
      {
        name: 'Добавить данные о анализах, hospitalItems',
        timeFrom: '18:40',
        timeTo: '19:00',
        color: 'white',
      },
      { name: 'Постирать носки, футболку и штаны', timeFrom: '21:00', color: 'black' },
      { name: 'Помыться', timeFrom: '22:00' },
    ],
    description: [
      { text: 'Не забывай выключить кофеварку', author: 'my' },
      { text: 'При оформлении заказа, товар уже идет в работу', author: 'my' },
    ],
  };
  //#endregion

  //#region Jokes
  public jokes: Comment[] = [
    {
      text: 'Там какой-то мальчик вечно сидит',
      sense: 'Вечность это хорошо, я могу быть разным',
      author: 'uchenica',
    },
    {
      text: 'Если бы врачи писали печатными буквами, мне было бы понятно как с врачами разговаривать',
      sense: 'Игра в мафию, Марк напротив',
      author: 'friend',
    },
  ];
  //#endregion

  //#region Taxies
  //Разница между оплатой квартиры
  //И разница между оплатой налогов

  //разница типов или отдельного поля
  private taxies: Record<string, Tax[]> = {
    forGovermentAsTax: [
      {
        executor: 'Отец',
        responsible: 'Отец',
        flats: 2,
        payment: { cash: 45, currency: 'BY' },
      },
    ], //Самозанятый 45 рублей в месяц, оплата до 22-ого числа
    // Если не оплачивать этот минимум 3 месяца подряд, налоговая принудительно снимет вас с учета.
    // После такого исключения снова стать плательщиком НПД можно будет только через 6 месяцев.
    /*
    Это защищает вас от попадания в базу не занятых и оплаты коммунальных услуг по полным тарифам.
    */
    //Оплата комуналок до 15 числа

    //104 рубля коммунальные, 31 рубля электричество, интернет 20 рублей
    //40 рублей
    forUtilityService: [
      {
        executor: 'Мать',
        responsible: 'Мать или Я',
        flats: 1,
        payment: { cash: 90, currency: 'BY' },
      },
      { executor: 'Мать', responsible: 'Я', flats: 1, payment: { cash: 30, currency: 'BY' } },
    ],
  };

  public getTax(): Record<string, Tax[]> {
    return this.taxies;
  }
  //#endregion

  //#region Fixes
  public Fixes: FixType[] = [
    {
      problem: 'Ноутбук, проблема в батарее питания ноутбука',
      possibleProblem: 'почини сразу, розетка не работает',
    },
    {
      problem: 'Вещи воняют',
      possibleProblem: 'Надо постирать, это общее',
    },
    {
      problem: 'Плесень в ванной',
      possibleProblem: 'Не ясна',
      comments: [{ author: 'dad', sense: '', text: 'Можно проветривать и открывать дверь' }],
    },
    {
      problem: 'Затянуть простынь на гладильную доску ',
      possibleProblem: 'Затягиваешь и замком фиксируешь, подкладывая паралон под простынь',
    },
    {
      problem: 'Починка очков',
      possibleProblem: 'Клей момент для всего Kimono',
      comments: [{ author: 'dad', sense: '', text: 'Общий раствора' }],
    },
  ];
  //#endregion

  //#region Wardrobe
  public staff: Staff[] = [
    {
      name: 'Футболка с надписью 66', //Постираны вещи, играем в шахматы в (неформальной) обстановке
      material: 'ХБ',
    },
    {
      name: 'Штаны зимние',
      material: 'ХБ',
    },
  ];
  //#endregion

  //#region Habbits
  public warmClothesHabit: Habit = {
    id: 'habit-101',
    title: 'Утеплиться перед выходом',
    icon: '🧥',
    createdAt: '2026-11-30T09:00:00Z',
    weatherTrigger: {
      isEnabled: true,
      feelsLikeThreshold: {
        operator: 'lt',
        value: 10, // Активировать, если ощущается ниже +10°C
      },
      outfitHint: 'Надеть майку ХБ под верхнюю одежду',
    },
    reminder: {
      isEnabled: true,
      time: '08:00',
      daysOfWeek: [1, 2, 3, 4, 5], // Только по будням
    },
    streak: {
      current: 4,
      best: 12,
    },
    rules: [],
  };

  public usingIron: Habit = {
    id: 'habbit-102',
    title: 'Эксплуатация утюга',
    createdAt: '2026-12-03T09:00:00Z',
    icon: '🧥',
    weatherTrigger: {
      isEnabled: true,
      feelsLikeThreshold: {
        operator: 'lt',
        value: 10, // Активировать, если ощущается ниже +10°C
      },
      outfitHint: 'Надеть майку ХБ под верхнюю одежду',
    },
    reminder: {
      isEnabled: true,
      time: '08:00',
      daysOfWeek: [1, 2, 3, 4, 5], // Только по будням
    },
    streak: {
      current: 4,
      best: 12,
    },
    rules: [
      {
        id: 1,
        text: 'Заливать воды в утюг много не нужно',
        isImportant: true,
      },
      {
        id: 2,
        text: 'Не переварачивать вниз проводом, льётся вода',
        isImportant: false,
      },
      {
        id: 3,
        text: 'Воду не оставляем иначе она начинает тухнуть', //После использования
        isImportant: true,
      },
      {
        id: 4,
        text: 'Не нажимать кнопку несколько раз (1-2 нажатий достаточно)',
        isImportant: false,
      },
    ],
  };
  //#endregion
}
