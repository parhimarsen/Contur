import { Component, computed, DOCUMENT, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HighlightPipe } from './pipes/highlite.pipe';
import { FormsModule } from '@angular/forms';
import { KeyValuePipe, NgTemplateOutlet } from '@angular/common';
import { ScheduleCardComponent } from './shared/componenta/scheduleCard/scheduleCardComponent';

//Поле которому надо присвоить значение
interface Money {
  cash: number;
  currency: 'BY' | 'RUB';
}

const Sites = {
  'Talon.by': 'Talon.by',
} as const;

const ActivePeriod = {
  '6 month': '6 month',
  year: 'year',
} as const;

const Roles = {
  Otolaryngologist: 'Otolaryngologist', //Выпал из коляски в млоденчестве и в 12 лет сломал нос упав с самоката, правильно будет вернуться и отдать тампоны врачу
  Dentist: 'Dentist',
  'Vrach-Infeccionist': 'Vrach-Infeccionist',
  'Pheldsher-laborant': 'Pheldsher-laborant',
  'No status': 'No status',
} as const;

const Departments = ['Отолорингологическое отделение', 'Рентгеновское отделение'] as const;

const Tests = {
  EKG: 'Electrokardiogramma',
  'Analiz mochi obshi': 'Analiz mochi obshi',
} as const;

//Разница между cancelled и closed
//Разница между issued и paused
const Statuses = {
  completed: 'completed',
  cancelled: 'cancelled',
  closed: 'closed',
  issued: 'issued',
  paused: 'paused',
  scheduled: 'scheduled',
} as const;

class Analysis {
  name: typeof Tests;
  constructor(name: typeof Tests) {
    this.name = name;
  }
}

export enum FacilityType {
  POLYCLINIC = 'Поликлиника', // УЗ «32-я городская клиническая поликлиника»
  HOSPITAL = 'Больница', // УЗ «4 ГКБ»
  RNPC = 'РНПЦ', // Республиканский научно-практический центр
  LABARATORY = 'Лаборатория', // Референс-лабаратория диагностики  ВИЧ/СПИД ГУ РЦГЭиОЗ ИФА ВИЧ
}

//Сок Яблочный Sampberry
// Уникальный номер направления / талона
// (typeof ReferralId)[number]
const ReferralId = ['73616262'] as const;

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

// Точная дата и время приема в РНПЦ (если это уже талон на время)
interface ReferralRB {
  idNapravlenia: (typeof ReferralId)[number];
  status: typeof Statuses;
  date: string;
  activePeriod?: typeof ActivePeriod; //Дублирование, ссылаемся как validUnit
  sourceFacilityName: FacilityType; //enum или const?
  department: string;
  targetFacilityName: FacilityType;
  officeNumber?: string;
  diagnosisPrimary: string;
  diagnosisNonPrimary: string;
  diagnosisCode?: string;
  isRepeat?: 'pervichnoe' | 'povtornoe';
  reason: string;
}

//Способность направить на анализы
interface ReferralSender {
  createReferral(patientName: string, tests: Analysis[]): ReferralRB;
}

class Doctor implements ReferralSender {
  name: string;
  role: (typeof Roles)[keyof typeof Roles];
  phone: string | null;
  constructor(name: string, role: (typeof Roles)[keyof typeof Roles], phone: string | null) {
    this.name = name;
    this.role = role;
    this.phone = phone;
  }

  // createReferral(patientName: string, tests: Analysis[]): ReferralRB {
  // return {
  //   idNapravlenia: ReferralId[0],
  //   status: Statuses.scheduled,
  //   date: '24.11.26',
  //   sourceFacilityName: FacilityType.POLYCLINIC, //enum или const?
  //   department: Departments[0],
  //   targetFacilityName: FacilityType.RNPC,
  //   //узнать у мамы как дальше действовать
  //   diagnosisPrimary: 'Посттравматическая деформация наружного носа',
  //   diagnosisNonPrimary: 'Дисфункция носового клапона с обеих сторон',
  //   diagnosisCode?: 'J34.2',
  //   reason: 'Консультация специалиста',
  // }
  createReferral(patientName: string, tests: Analysis[]): ReferralRB {
    throw new Error('Method not implemented.');
  }
}

class Intern extends Doctor {}

interface TodoItem {
  title: string;
  description: string;
  location: string;
  dateNapravlenia: string;
  datePoluchenia?: string;
  dateVidachi: string;
  srokDeistviaNapravlenia?: (typeof ActivePeriod)[keyof typeof ActivePeriod];
  activePeriod?: (typeof ActivePeriod)[keyof typeof ActivePeriod];
  referrer: ReferralSender;
  doctor?: Doctor;
  isRepeat?: 'pervichnoe' | 'povtornoe';
  //Todo статус прямолинеен, отвечает только за мои личные действия
  status: 'completed' | 'closed' | 'paused';
}

//Повторить разницу между классом и интерфейсом
//Union Type (литеральный тип)
//insight - outsight, внутреннее пространство, внешнее пространство
interface LocationData {
  label: string;
  resources: Resource[];
  status: 'insight' | 'outside';
}

const ADRESSES = [
  'ул. Голубева 14Б', //Evroopt
  'ул. Горецкого Максима, 2', //Gippo
  'ул. Алибегова 12б', //Wildberries
  'пр-т Газеты Правда 20', //Santa //Belpochta
  'ул. Семашко 10', //Мама уже побежала ждать тебя не будет (надо было выписать адрес и с какой почты)
] as const;

const brakovanaiaKurtka = ['Karman ne zashit'] as const;
//Белпочта №116 Праспект газеты «Правда» 20, Мінск, Мінская вобласць 220089

const SHOPS = [
  'Evroopt',
  'Gippo',
  'Sosedi',
  'Metro',
  'Kiosk',
  'TransportVoditel',
  'Papa Doner',
  'Question',
  'Apteka',
  'Wildberries',
  'Hospital',
  'Tair',
  'Groshik',
  'Santa',
  'Dolina Roz',
  'Belpochta',
] as const;

const ADDRESSES = [
  'ул. Голубева 14Б',
  'ул. Горецкого Максима, 2',
  'ул. Алибегова 12б',
  'пр-т Газеты Правда 20',
  'ул. Семашко 10',
] as const;

type Shop = (typeof SHOPS)[number];
type Address = (typeof ADDRESSES)[number];

// Partial нужен, так как адреса есть не для всех магазинов из SHOPS
const SHOP_TO_ADDRESS = {
  Evroopt: 'ул. Голубева 14Б',
  Gippo: 'ул. Горецкого Максима, 2',
  Wildberries: 'ул. Алибегова 12б',
  Sosedi: 'ул. Алибегова 12б',
  Santa: 'пр-т Газеты Правда 20',
  Belpochta: 'пр-т Газеты Правда 20', // Или 'пр-т Газеты Правда 20/1'
  Hospital: 'ул. Семашко 10',
} as const satisfies Partial<Record<Shop, Address>>;

const BUTTONSTR = ['Show', 'Hide'] as const;

type Adress = (typeof ADRESSES)[number];

const PRODUCTIONS = ['USA', 'RB'] as const;

//Нелогично
type Category = 'my' | 'mom' | 'dad' | 'uchenica' | 'friend' | 'none';

type Package = 'banka' | 'upakovka';

interface ProductItem {
  id: string;
  countNumber?: number;
  articul?: string;
  name: string;
  description?: string;
  category: Category;
  price?: number;
  index?: number;
  cashPrice?: number;
  cardPrice?: number;
  isImpulsiveSpending?: boolean;
  isPossiblePriceExist?: boolean;
  count: number;
  packageType?: Package;
  adress?: Adress;
  production?: (typeof PRODUCTIONS)[number];
  productionQrCodeNumber?: string;
  rasprostranitelRBNumber1?: string; //FBS Первая группа цифр, По нему продавец и консультант (склад) сверяют конкретное отправление в системе
  rasprostranitelRBNumber2?: string; //DBS Вторая группа цифр, Сотрудники сортировочного центра, и ПВЗ используют эти 4 крупные цифры для быстрой визуальной сверки и поиска посылки на полке без сканера
  shop?: Shop[];
}

interface Skill {
  name: string;
  category: string;
}

//Надо разобраться со смыслами литеральных типов
interface Resource {
  name?: string;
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

interface ScheduleItem {
  name: string;
  timeFrom: string;
  timeTo?: string;
  color?: 'black' | 'red' | 'green' | 'yellow' | 'orange' | 'blue' | 'white';
}

export interface Schedule {
  title: string;
  items: ScheduleItem[];
  description?: Comment[];
}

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
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
//Как только монолит превысит 500 строк кода, мы разделяем монолит на 3 класса
export class App implements OnInit {
  private document = inject(DOCUMENT);

  protected readonly title = signal('Contur');

  private readonly STORAGE_KEY = 'cash_Belarus_Bank';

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

  // Срабатывает автоматически при инициализации компонента
  ngOnInit(): void {
    // this.setMoney(this.cashBelarusBank.cash);
    this.loadFromStorage2();
  }

  public saveToStorage2() {
    const localStorage = this.document.defaultView?.localStorage;
    localStorage!.setItem(this.STORAGE_KEY, JSON.stringify(this.cashBelarusBank));
    this.isDisabled = !this.isDisabled;
  }

  public setMoney(amount: number | null) {
    const localStorage = this.document.defaultView?.localStorage;
    if (amount) {
      localStorage!.setItem(this.STORAGE_KEY, JSON.stringify({ cash: amount, currence: 'BY' }));
      this.loadFromStorage2();
    }
    this.value3 = null;
  }

  //Жизнненные циклы компонента
  public loadFromStorage2() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      this.cashBelarusBank = JSON.parse(data);
    }
  }

  //Проверить, будет ли это работать? toFixed(2)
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
      .map((id) => this.products.find((product) => product.id === id))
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
        { name: 'История про кино', type: 'immaterial' },
        { name: 'История про мою зависимость, игра в шахматы', type: 'immaterial' },
        { name: 'От мамы, демонстрация букета цветов', type: 'immaterial' },
        { name: 'Воспоминания', type: 'immaterial' },
        { name: 'Воспоминания', type: 'immaterial' },
        { name: 'Шоколадные вафли', type: 'immaterial' },
        { name: 'Разговор с отцом', type: 'immaterial' },
        { name: 'Картошка', type: 'material' },
        { name: 'Форель', type: 'material' },
        { name: 'История про Таля', type: 'immaterial' },
        { name: 'Каша', type: 'material' },
        { name: 'Бутерброд с маслом', type: 'material' },
        { name: 'Информация про протез ноги', type: 'immaterial' },
        { name: 'Стул', type: 'material' },
        { name: 'Две шутки без контекста', type: 'immaterial' },
        {
          name: 'Информация про слугу и служанку, где слуга хочет госпожу, служанка даёт намеки, но страсти (поигрались и разошлись, не узаконили брак)',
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
        //Лилит во 2 доме, весы, не хвастаться собственной исключительностью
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
      ],
      status: 'outside',
    },
  };

  public clear() {
    this.locationResources = {};
  }
  //#endregion

  //#region Evroopt

  //1.20 Bileti на общественном транспорте (1.20 в киоске напротив - 'наискосок' Таира)

  //Переписать разделение логики на два варианта
  protected products: ProductItem[] = [
    {
      id: 'jetoni',
      name: 'Количество жетонов',
      category: 'my',
      price: 1.15,
      count: 2,
      shop: ['Metro'],
    },
    {
      id: 'bileti',
      name: 'Количество билетов',
      category: 'my',
      price: 1.1,
      count: 3,
      shop: ['Metro'],
    },
    {
      id: 'biletiPosle25.11.2026',
      name: 'Количество билетов',
      category: 'dad',
      price: 1.2,
      count: 2,
      shop: ['Kiosk'],
    },
    {
      id: 'biletiuVoditeliaPosle25.11.2026',
      name: 'Количество билетов',
      category: 'dad',
      price: 1.25,
      count: 4,
      shop: ['TransportVoditel'],
    },
    {
      id: 'vafliLetnie',
      name: 'Вафли черноморские',
      category: 'my',
      price: 1.15,
      count: 5,
      shop: ['Evroopt', 'Sosedi'],
    },
    {
      id: 'vafliZamena',
      name: 'Вафли черноморские',
      category: 'my',
      price: 1.39,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'vafliZimnie',
      name: 'Вафли черноморские',
      category: 'my',
      price: 1.41,
      count: 4,
      shop: ['Sosedi'],
    },
    {
      id: 'vafliNaFructoze',
      name: 'Вафли на фруктозе',
      category: 'mom',
      price: 2.09,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'noski',
      name: 'Мужские носки',
      category: 'my',
      price: 3.59,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'zubnaiaShiotka',
      name: 'Зубная щётка Colgate',
      category: 'my',
      price: 7.99,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'saharBeliCrystal',
      name: 'Сахар белый кристалический', //Надо было вскрывать пластиковую упаковку
      category: 'my',
      price: 2.59,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: 'cashaColos',
      name: 'Каша Колос',
      category: 'my',
      price: 1.79,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: 'cashaColos2',
      name: 'Каша Колос',
      category: 'my',
      price: 1.88,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'hlebPolevoi',
      name: 'Хлеб Полевой',
      category: 'my',
      price: 1.29,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'hlebPhitnes',
      name: 'Хлеб Фитнес',
      category: 'my',
      price: 1.7,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: 'masloBrestLitovsk',
      name: 'Масло Брест Литовское',
      category: 'my',
      price: 5.47,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'prianikiKorovka',
      name: 'Пряники "КОРОВКА"',
      category: 'mom',
      price: 2.29,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'napitokRastvorimi',
      name: 'Напиток растворимый "BORHILL"',
      category: 'mom',
      price: 5.49,
      count: 3,
      packageType: 'banka',
      shop: ['Sosedi'],
    },
    {
      id: 'paketMaikaBiorazlagaemii',
      name: 'Пакет-майка биоразлагаемый (компостируемый) Санта',
      category: 'mom',
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'bagetRustikRganoi',
      name: 'Багет рустик ржаной',
      category: 'mom',
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'containerDliaSboraBiomaterialov',
      name: 'Контейнер для сбора биоматериалов',
      category: 'my',
      price: 0.82,
      count: 1,
      shop: ['Apteka'],
    },
    {
      id: 'masloBellakt',
      name: 'Масло БЕЛЛАКТ',
      category: 'my',
      price: 4.29,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'hlebPhitnes',
      name: 'Хлеб ФИТНЕС',
      category: 'my',
      price: 1.7,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'hlebRapsoviy',
      name: 'Хлеб РАПСОВЫЙ',
      category: 'my',
      price: 1.72,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'Bahili',
      name: 'Контейнер для бахил',
      category: 'my',
      price: 0.5,
      count: 1,
      shop: ['Hospital'],
    },
    {
      id: 'buketHrizantem',
      name: 'Букет хризантем',
      category: 'my',
      price: 35,
      count: 2,
      isImpulsiveSpending: true,
      shop: ['Dolina Roz'],
    },
    {
      id: 'Tvorog "101"',
      name: 'Творог (зерно, сливки) 5%',
      category: 'my',
      price: 1.33,
      count: 1,
      adress: SHOP_TO_ADDRESS.Evroopt,
      shop: ['Evroopt'],
    },
    {
      id: 'Hleb "Mamin Vibor"',
      name: 'Хлеб "Мамин Выбор"',
      category: 'my',
      price: 1.56,
      count: 1,
      adress: SHOP_TO_ADDRESS.Evroopt,
      shop: ['Evroopt'],
    },
    {
      id: 'masloSlivochnoeZdravushka',
      name: 'Масло сл. ЗДРАВУШКА 82.5%',
      category: 'my',
      price: 4.69,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: 'sirokMolochnaiaStrana',
      name: 'СЫРОК ГЛ.МОЛОЧНАЯ СТРАНА 23%',
      category: 'my',
      price: 1.01,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'slodich',
      name: 'Печенье "СЛОДЫЧ"',
      category: 'mom',
      price: 2.79,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'smetanaBrestLiotovsk',
      name: 'Сметана "БРЕСТ ЛИТОВСКАЯ"',
      category: 'mom',
      price: 3.95,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'smetanaLiahovichiok',
      name: 'Сметана "Ляховичок"',
      category: 'mom',
      price: 3.38,
      count: 1,
      shop: [],
    },
    {
      id: 'tvorogLiahovichiok',
      name: 'Творог "Ляховичок"',
      category: 'mom',
      price: 2.26,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'smetanaLiahovichi',
      name: 'Сметана "Ляховичи"',
      category: 'mom',
      price: 3.38,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'studenUtiniy',
      name: 'Студень "УТИНЫЙ"',
      category: 'mom',
      price: 6.11,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'sosiskiMolochn',
      name: 'Сосиски "МОЛОЧНЫЕ"',
      category: 'mom',
      price: 5.24,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'maslo',
      name: 'Масло "ЭЛИТНОЕ"',
      category: 'mom',
      price: 3.87,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'tvorog',
      name: 'Творог "Ляховичи"',
      category: 'mom',
      price: 2.15,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'tvorog',
      name: 'Творог 12% Агрокомбинат Снов',
      category: 'mom',
      price: 2.89,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: 'molokoLiahovichok',
      name: 'Молоко "Ляховичок"',
      category: 'mom',
      price: 3.19,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'tvorogTradiciony',
      name: 'Творог Традиционный',
      category: 'mom',
      price: 1.98,
      count: 2,
      shop: ['Sosedi'],
    },
    {
      id: 'tvorogBabushkinaKrinka',
      name: 'Творог Бабушкина Крынка',
      category: 'mom',
      price: 2.25,
      count: 4,
      shop: ['Evroopt'],
    },
    {
      id: 'trvorogSlavianskieTradicii',
      name: 'Славянские Традиции',
      category: 'mom',
      price: 2.89,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: 'trvorogSlavianskieTradicii2',
      name: 'Славянские Традиции (5%)',
      category: 'mom',
      price: 1.79,
      count: 2,
      shop: ['Evroopt'],
    },
    {
      id: 'salatKapustaPoDomashnemu',
      name: 'Капуста "ПО-ДОМАШНЕМУ"',
      category: 'mom',
      price: 6.29,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'hlopiaGercules',
      name: 'Хлопья крупные овсяные геркулес',
      category: 'mom',
      price: 6.31,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: 'balzamDliaGub',
      name: 'Бальзам для губ "Скорая помощь"',
      category: 'mom',
      price: 5.39,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: 'hlebKaspiskiy',
      name: 'Хлеб Каспийский',
      category: 'mom',
      price: 1.49,
      count: 1,
      shop: ['Question'],
    },
    {
      id: 'pashtetNegnii',
      name: 'Паштет "НЕЖНЫЙ"',
      category: 'mom',
      price: 2.07,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'vodaPitevaiaMinskaya',
      name: 'ВОДА ПИТ. МИНСКАЯ ПРИРОДНАЯ',
      category: 'mom',
      price: 2.06,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'shokoladTrufelniy',
      name: 'Шоколад Трюфельный',
      category: 'mom',
      price: 2.99,
      count: 3,
      shop: ['Evroopt'],
    },
    {
      id: 'sirBrestLitovsk',
      name: 'Сыр "БРЕСТ ЛИТОВСК"',
      category: 'mom',
      price: 11.59,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'salfetkiBumagnie',
      name: 'Салфетки бумажные',
      category: 'mom',
      price: 0.99,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'makaroniReggia',
      name: 'Макароны Региа',
      category: 'mom',
      price: 3.99,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'makaroniZdorovoeMenu',
      name: 'Мак. изд. "ЗДОРОВОЕ МЕНЮ"',
      category: 'mom',
      price: 1.79,
      count: 3,
      shop: ['Evroopt'],
    },
    {
      id: 'hlebImperatorskiy',
      name: 'Хлеб "ИМПЕРАТОРСКИЙ"',
      category: 'mom',
      price: 3.59,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'masloElitnoe',
      name: 'Масло "ЭЛИТНОЕ"',
      category: 'mom',
      price: 3.87,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'colbaskyOhotn',
      name: 'Колбаски "ОХОТН"',
      category: 'mom',
      price: 4.39,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'hlebVodar',
      name: 'Хлеб "ВОДАР"',
      category: 'mom',
      price: 1.35,
      count: 2,
      shop: ['Evroopt'],
    },
    {
      id: 'tortLeningradsky',
      name: 'Торт Ленинградский',
      category: 'mom',
      price: 17.99,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'hunterClassic',
      name: 'Хантер Классик',
      category: 'mom',
      price: 5.9,
      count: 1,
      shop: ['Papa Doner'],
    },
    {
      id: 'ketchupHainc',
      name: 'Кетчуп "ХАЙНЦ"',
      category: 'mom',
      price: 4.79,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'masloToplenoe',
      name: 'Масло топленое 20%',
      category: 'mom',
      price: 23.99,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'zubnaiaPastaBiorepair',
      name: 'Зубная паста Biorepair',
      description:
        'Не содержит фтор, парабены, SLS, диоксид титана, вытащите пасту размером с горошину и чистите зубы 2 минуты',
      category: 'mom',
      price: 20,
      isPossiblePriceExist: true,
      count: 1,
      shop: ['Wildberries'],
    },
    {
      id: 'pechenieDiabeticheskoe',
      name: 'Печенье "ДИАБЕТИЧЕСКОЕ"',
      category: 'mom',
      price: 1.39,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'batonchikApaxNUTSBERG',
      name: 'Батончик apax "NUTSBERG"',
      category: 'mom',
      price: 1.49,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'shipovnik',
      name: 'Шиповник',
      description: 'Содержит много витамина C',
      category: 'mom',
      price: 5,
      isPossiblePriceExist: true,
      count: 1,
      shop: ['Tair'],
    },
    {
      id: 'tvorogMinskayaMarka',
      name: 'Творог Минская Марка 9%',
      category: 'dad',
      price: 1.99,
      count: 6,
      shop: ['Evroopt'],
    },
    {
      id: 'tvorogMinskayaMarka',
      name: 'Творог Минская Марка 9%',
      category: 'dad',
      price: 2,
      isPossiblePriceExist: true,
      count: 4,
      shop: ['Groshik'],
    },
    {
      id: 'tvorogSavushkin',
      name: 'Творог Савушкин 2%',
      category: 'mom',
      price: 1.87,
      count: 1,
      shop: ['Gippo'],
    },
    {
      id: 'savushkinProduct',
      name: 'Савушкин Продукт',
      category: 'mom',
      price: 2,
      isPossiblePriceExist: true,
      count: 2,
      shop: ['Santa'],
    },
    //с мамой конкретные цифры не запомнились)
    {
      id: 'kokosovoeMoloko',
      name: 'Кокосовое молоко',
      category: 'mom',
      price: 11,
      isPossiblePriceExist: true,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'kokosovoeMoloko',
      name: 'Кокосовое молоко',
      category: 'mom',
      price: 11,
      isPossiblePriceExist: true,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'vafliNaFructoze',
      name: 'Вафли "НА ФРУКТОЗЕ"',
      category: 'mom',
      price: 1.7,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'lavashRomashka',
      name: 'Лаваш "РОМАШКА"',
      category: 'mom',
      price: 3.79,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'vafliChernomorskie',
      name: 'ВАФЛИ "ЧЕРНОМОРСКИЕ ТОП"',
      category: 'mom',
      price: 1.15,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'grechka',
      name: 'Крупа греч. "СТОЛИЧ.МЕЛЬНИЦА"',
      category: 'mom',
      price: 2.69,
      count: 1,
      shop: ['Evroopt'],
    },
    {
      id: 'kovrigka',
      name: 'Берестейский пекарь Берестейская',
      category: 'mom',
      price: 4.18,
      count: 1,
      shop: ['Santa'],
    },
    {
      id: 'chokolateBotle',
      name: 'Шоколадная бутылочка',
      category: 'mom',
      price: 1,
      isPossiblePriceExist: true,
      count: 1,
      shop: ['Sosedi'],
    },
    {
      id: 'tvorog',
      name: 'Творог Complimilk (6%)',
      category: 'mom',
      price: 2,
      count: 2,
      isPossiblePriceExist: true,
      shop: ['Sosedi'],
    },
    {
      id: 'sokIablochni',
      name: 'Сок яблочный (прямого отжима)1л',
      category: 'mom',
      price: 5.26,
      count: 1,
      shop: ['Evroopt'],
    },
  ];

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
      description: 'без веревочки',
      category: 'none',
      price: 100.67,
      isPossiblePriceExist: true,
      count: 1,
      production: 'USA',
    },
  ];

  // (Размеры: длина 4.5 см, ширина/толщина около 1,5–2 см)
  protected wildberiesStaff: ProductItem[] = [
    {
      id: '10450365', //8
      countNumber: 352,
      articul: '440400',
      name: 'Носовые тампоны Merocel педиатрические',
      category: 'my',
      price: 134.79,
      isPossiblePriceExist: true,
      count: 1,
      adress: SHOP_TO_ADDRESS.Wildberries,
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
      adress: SHOP_TO_ADDRESS.Santa,
      production: 'RB', //Частное унитарное предприятие «Эндбьютифри»
    },
  ];

  public saveToStorage() {
    const localStorage = this.document.defaultView?.localStorage;
    localStorage!.setItem('shopping_list', JSON.stringify(this.products));
  }

  //Жизнненные циклы компонента
  public loadFromStorage() {
    const data = localStorage.getItem('shopping_list');
    if (data) {
      this.products = JSON.parse(data);
    }
  }

  //Повторить передачу по ссылке и передачу по значению
  //get can not have parameters
  myProducts(shop: (typeof SHOPS)[number]) {
    let copyProducts = this.products.slice();
    return copyProducts
      .filter((item) => item.category === 'my')
      .filter((item) => item.shop?.includes(shop));
  }

  momProducts(shop: (typeof SHOPS)[number]) {
    let copyProducts = this.products.slice();
    return copyProducts
      .filter((item) => item.category === 'mom')
      .filter((item) => item.shop?.includes(shop));
  }

  dadProducts(shop: (typeof SHOPS)[number]) {
    let copyProducts = this.products.slice();
    return copyProducts
      .filter((item) => item.category === 'dad')
      .filter((item) => item.shop?.includes(shop));
  }

  totalSum(category: Category | null): number {
    let copyProducts = this.products.slice();
    if (category === null) {
      return copyProducts.reduce((sum, item) => sum + (item.price as number) * item.count, 0);
    }

    copyProducts = copyProducts.filter((item) => item.category === category);
    return copyProducts.reduce((sum, item) => sum + (item.price as number) * item.count, 0);
  }

  //Это не штучный товар в дальнейшем надо посчитать за килограмм
  public costKlubnika: number = 8.99; //0.234
  public costGrudkaCiplionokDzerginsk: number = 9.89; //0.722
  public costPerecKrasniy: number = 11.52; //0.164
  public costOgurecGladkiy: number = 6.23; //0.33
  public costPhasolStruchkovaia: number = 6.69; //0.402
  public costMorkovMitaya: number = 1.99; //0.296 + 0.308
  public costMorkovMitayaEvroopt: number = 1.79; //0.318
  public costPhorelGippo: number = 49.99; //0.88 + 0.768
  public costCheaseBrestLitSavier: number = 32.45; //0.234
  public costBanana: number = 4.49; //0.514
  public costBananaSanta1kg: number = 4.59; //0.446
  public costKlementinSanta1kg: number = 6.99; //0.118
  public costKiviBabochka: number = 6.99; //0.102
  public costKapustaCvetnaia: number = 5.99; //0.902
  public costKonfetuArahisovie: number = 19.99; //0.158
  public costOgurciSolenieRB: number = 6.75; //0.308
  public costKartofelGZRB: number = 1.09; //0.634
  public costGrudkaHalial: number = 10.59; //0.842
  public costPhileDliaZapicania: number = 20.99; //0.868
  public costVafliLillipo: number = 8.99; //0.12
  public costHurma: number = 5.99; //0.444
  public costRibaPhilePangaciusa: number = 10.99; //1.4
  public costLukRepchiatyGippo: number = 1.45; //0.254
  public costTomatSlivovidniy: number = 11.39; //0.502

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
        'Обжарка и мяса на сильном огне до корочки, добавление лука и моркови (соломкой), тушение (залить горячую воду)',
    },
    {
      id: 'plovMomMy',
      name: 'Плов собственного приготовления',
      ingredients: [
        { name: 'Плов' }, //Варить 40 минут
        { name: 'Топленое масло 20%' }, //Эмульсия (резиновый - плов, если разваренный - каша)
        { name: 'Сосика охотничья копченая' }, //копченая - 1 мин, пленка съедобная
      ],
      preparationMethod: 'Варить плов в соленой воде 25 минут',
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
  ];
  //#endregion

  //#region Hospital and IT
  private medCardNumber: string = '127783';
  private hospitalUchastok: string = '06';

  //Посмотри каким образом считываются штрихкоды с листа
  protected readonly items = signal<TodoItem[]>([
    {
      title: 'Эхокардиограмма',
      description:
        'Забрать в 301 кабинете результаты, когда пойдёшь сдавать анализы крови!' +
        'Раньше я заносил самостоятельно, пойми разницу между 07:00 - 09:00(работающие) и 09:00 - 11:00(остальные).' +
        'Вывод к прошлому: Анализы забираются, когда нету большой очереди, можно было уйти, интуитивно ты же понял!',
      location: '32 поликлиника, 301 кабинет',
      dateNapravlenia: '27.10.2026',
      dateVidachi: '13.11.2026', //Сами подписывают
      //ActivePeriod нету
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    {
      title: 'Анализ крови общий',
      description: '7:00 до 9:00 работающие, 9:00 до 11:00 остальные категории пациентов',
      location: '32 поликлиника, 321 кабинет',
      dateNapravlenia: '27.10.2026',
      dateVidachi: '16.11.2026',
      //ActivePeriod нету
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    {
      title: 'Анализ мочи общий',
      description: '7:00 до 11:00',
      location: '32 поликлиника, 329 кабинет',
      dateNapravlenia: '27.10.2026',
      dateVidachi: '16.11.2026',
      //ActivePeriod нету,
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    {
      title: 'Коагулограмма (гемостазиограмма)',
      description: 'с 08:00 до 11:00. Сжимаешь кулак во время процедуры, после разжимаешь.',
      location: 'Семашко 10, 445-1',
      dateNapravlenia: '27.10.2026',
      datePoluchenia: '19.11.2026',
      dateVidachi: 'Не помню',
      srokDeistviaNapravlenia: '6 month',
      activePeriod: ActivePeriod['6 month'],
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    {
      title: 'Флюрография',
      description: 'Сделал, осталось забрать в 4-ом окне',
      location: '32 поликлиника, 102 кабинет',
      dateNapravlenia: '27.10.2026', //Они пишут от "refferer"
      dateVidachi: '16.11.2026',
      activePeriod: ActivePeriod['6 month'],
      doctor: new Doctor('Т. А. Скорб', Roles['No status'], null),
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    {
      title: 'Направление на исследование биологического материала для диагностики ВИЧ, СИФИЛИСА',
      description: '7:00-11:30',
      location: '32 поликлиника, 508 кабинет',
      dateNapravlenia: '27.10.2026',
      dateVidachi: '19.11.2026',
      datePoluchenia: '-',
      //ActivePeriod нету
      doctor: new Doctor('Полюхович Диана Александровна', Roles['Pheldsher-laborant'], null), //(Role - Laboratory) referrer: create new Class for different role
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      isRepeat: 'pervichnoe',
      status: 'completed',
    },
    {
      title: 'ИФА Гепатиты',
      description: 'Показатели anti-HCV И HBs Ag',
      location: '32 поликлиника, 508 кабинет',
      dateNapravlenia: '27.10.2026',
      dateVidachi: '16.11.2026',
      datePoluchenia: '18.11.2026',
      srokDeistviaNapravlenia: '6 month',
      //ActivePeriod нету
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
    // {
    //   title: 'Рентген ППН',
    //   description:
    //     'КТ ОНП, возможно диск нужно купить, не обязательно! Так и получилось, она мне сказала, что диск вам пригодится. Похожа на девушку из ресторана, Аню.',
    //   location: '32 поликлиника, 715 кабинет',
    //   date: 'в течение месяца',
    //   referringPhysician: 'Лукашевич Ольга Николаевна',
    //   isActive: false,
    // },
    {
      title: 'Заключение стоматолога',
      description:
        'Санация зубов, когда нос будет сломан, зубы не почистишь, поэтому после важно оплатить санацию.',
      location: '13 стоматологичкая поликлиника, 105 кабинет',
      dateNapravlenia: '',
      dateVidachi: '29.10.2026',
      doctor: new Intern('Флудро Е.А.', Roles.Dentist, null),
      referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
      status: 'completed',
    },
  ]);

  //от Виолетты
  protected readonly itemsIT = signal<TodoItem[]>([
    // {
    //   title: 'Создать резюме для Альфа-Банка',
    //   description: 'До госпитализации',
    //   location: '-',
    //   date: 'до 4 ноября',
    //   isActive: false,
    // },
    // {
    //   title: 'Создать резюме для продуктового магазина',
    //   description: 'До госпитализации',
    //   location: '-',
    //   date: 'до 4 ноября',
    //   isActive: true,
    // },
  ]);

  protected readonly sortedHospitalItems = computed(() => this.sortTodos(this.items()));
  protected readonly sortedItItems = computed(() => this.sortTodos(this.itemsIT()));

  private sortTodos(list: TodoItem[]): TodoItem[] {
    return [...list].sort((a, b) => Number(a.status) - Number(b.status));
  }
  //#endregion

  //#region DailyRoutine и БЫТ
  protected mondaySchedule: Schedule = {
    title: 'Понедельник',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '8:05', color: 'red' },
      { name: 'Роспись в 229', timeFrom: '16:00', color: 'green' },
      {
        name: 'Забрать анализы крови 506',
        timeFrom: '16:05',
        color: 'green',
      },
      { name: 'У отца будильник, закапать глаза', timeFrom: '21:00' },
      { name: 'Постирать носки', timeFrom: '22:00' },
    ],
  };

  protected tuesdaySchedule: Schedule = {
    title: 'Вторник',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '8:05', color: 'red' },
      { name: 'У отца будильник, закапать глаза', timeFrom: '21:00' },
      {
        name: 'Купить гранатовый сок, я сдал много крови из вены',
        timeFrom: '21:40',
        color: 'red',
      },
      { name: 'Постирать носки', timeFrom: '22:00' },
    ],
    description: [{ text: 'Не забывай про витамины', author: 'mom' }],
  };

  protected wendsdaySchedule: Schedule = {
    title: 'Среда',
    items: [
      { name: 'Подъем', timeFrom: '08:40' },
      { name: 'Завтрак кашей', timeFrom: '8:45' },
      { name: 'Выпить сок яблочный', timeFrom: '11:30', color: 'yellow' },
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
      { name: 'Сходить за товаром в Wilberries, он оплачен и готов к выдачи', timeFrom: '10:30' },
      {
        name: 'Проанализировать диалог с Марком и Алесем, идея разницы forward и reply (своё объяснение)',
        timeFrom: '12:15',
        color: 'green',
      },
      {
        name: 'Записаться на дату перед новым годом в шахматный кофе-бар "Peshka", спланировать дату, пригласил Алеся', // 3 вопроса shop
        timeFrom: '12:30',
        color: 'green',
      },
      { name: 'Перед обедом фруктовый салат', timeFrom: '14:30', color: 'orange' },
      { name: 'Brain storm с Алесем "Прошлое"', timeFrom: '14:30', timeTo: '15:10', color: 'blue' },
      {
        name: 'Помыть Rox после салата, выписать рецепт фруктового салата',
        timeFrom: '17:10',
        color: 'red',
      },
      { name: 'Обед мокоронами с морковкой и курицей', timeFrom: '17:40', color: 'orange' },
      { name: 'Туалет', timeFrom: '17:55', timeTo: '18:00', color: 'white' },
      { name: 'Опрос RebotaTUTBY', timeFrom: '18:03', timeTo: '18:10', color: 'orange' },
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
    ],
  };

  protected fridaySchedule: Schedule = {
    title: 'Пятница',
    items: [
      { name: 'Подъем', timeFrom: '08:00' },
      { name: 'Завтрак кашей', timeFrom: '08:05' }, //овсяная
      { name: 'Пойти в соседи за кашей, маслом и хлебом', timeFrom: '09:00' }, //Стоит добавить в покупки перловку и соль
      { name: '2 завтрак', timeFrom: '11:20', timeTo: '11:44' }, //плов собственного приготовления productId: ['colbaskyOhotn', 'momIngredientPerlovka', 'masloToplenoe']
      { name: 'Медитация', timeFrom: '11:50', timeTo: '12:05' },
      { name: 'Составить резюме JS, TS разработчик', timeFrom: '12:10', timeTo: '12:40' },
      { name: 'Обед "Сырники Сладкие (с сахаром)"', timeFrom: '13:30', timeTo: '13:40' },
      { name: 'Просмотр "Милый дом"', timeFrom: '17:40', timeTo: '18:23' }, //Incredibles(2004) партия с void_Sai34; -> Милый дом (6 серия)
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
    ],
  };

  protected suturdaySchedule: Schedule = {
    title: 'Суббота (выходной)',
    items: [
      {
        name: 'Спросить у Марка, про выбранный ресторан, посоветовать что-нибудь по поводу общения с официантами',
        timeFrom: '11:00',
        timeTo: '12:07',
        color: 'green',
      },
      { name: 'Купить масло в соседях', timeFrom: '12:30', timeTo: '12:44', color: 'green' }, //Хлеб, каша, сахар, вода были куплены, купил интуитивно сырок вместо вафель черноморских
      { name: 'Обед сырниками', timeFrom: '12:55', timeTo: '13:07', color: 'orange' },
      { name: 'Стирка трусов', timeFrom: '13:10', timeTo: '13:14', color: 'white' },
      { name: 'Работа над проектом', timeFrom: '13:30', timeTo: '15:20', color: 'yellow' },
      {
        name: 'Обед, плов из перловки и томатная паста',
        timeFrom: '15:30',
        timeTo: '15:40',
        color: 'orange',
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

  protected sundaySchedule: Schedule = {
    title: 'Воскресенье',
    items: [
      { name: 'Подъем', timeFrom: '09:30' },
      { name: 'Завтрак кашей', timeFrom: '9:35' },
      { name: 'Снять деньги в Беларусь банке', timeFrom: '9:40', color: 'green' },
      { name: 'WildBerries ПРОЧИТАЙ description', timeFrom: '12:00', color: 'red' },
      { name: 'Добавить данные о анализах, hospitalItems', timeFrom: '12:10', color: 'white' },
      {
        name: 'Прочитать про разницу между Input и input в Angular',
        timeFrom: '15:40',
        color: 'green',
      },
      { name: 'Постирать носки', timeFrom: '21:00', color: 'black' },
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
  private taxies: Record<string, Tax> = {
    forGovermentAsTax: {
      executor: 'Отец',
      responsible: 'Отец',
      flats: 2,
      payment: { cash: 45, currency: 'BY' },
    }, //Самозанятый 45 рублей в месяц, оплата до 22-ого числа
    // Если не оплачивать этот минимум 3 месяца подряд, налоговая принудительно снимет вас с учета.
    // После такого исключения снова стать плательщиком НПД можно будет только через 6 месяцев.
    /*
    Это защищает вас от попадания в базу не занятых и оплаты коммунальных услуг по полным тарифам.
    */
    //Оплата комуналок до 15 числа

    //104 рубля коммунальные, 31 рубля электричество, интернет 20 рублей
    //40 рублей
    forUtilityService: {
      executor: 'Мать',
      responsible: 'Мать или Я',
      flats: 1,
      payment: { cash: 120, currency: 'RUB' },
    },
  };

  public getTax(): Record<string, Tax> {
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
  ];
  //#endregion
}
