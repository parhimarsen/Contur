import { TodoItem } from '../interfaces/todoItem';
import { ActivePeriod } from '../models/constants/ActivePeriod';
import { Departments } from '../models/constants/Departments';
import { ReferralId } from '../models/constants/RefferalId';
import { Roles } from '../models/constants/Roles';
import { Statuses } from '../models/constants/Statuses';
import { Doctor } from '../models/Doctor';
import { FacilityType } from '../models/enums/FacilityType';
import { Intern } from '../models/Intern';
import { Profile } from '../models/Profile';

export const INITIAL_HOSPITAL_ITEMS: TodoItem[] = [
  {
    id: 22500,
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
    status: 'closed',
  },
  {
    id: 85675,
    title: 'Анализ крови общий',
    description: '7:00 до 9:00 работающие, 9:00 до 11:00 остальные категории пациентов',
    location: '32 поликлиника, 321 кабинет',
    dateNapravlenia: '27.10.2026',
    dateVidachi: '16.11.2026',
    //ActivePeriod нету
    referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
    status: 'paused',
  },
  {
    id: 83695,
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
    id: 3972,
    title: 'Коагулограмма (гемостазиограмма)',
    description: 'с 08:00 до 11:00. Сжимаешь кулак во время процедуры, после разжимаешь.',
    location: 'Семашко 10, 445-1',
    dateNapravlenia: '27.10.2026',
    datePoluchenia: '19.11.2026',
    dateVidachi: 'Не помню',
    srokDeistviaNapravlenia: ActivePeriod['6 month'],
    //ActivePeriod нету,
    referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
    status: 'completed',
  },
  {
    articul: 'ОСТ27112736043',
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
    id: 3824,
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
    id: 4526,
    title: 'ИФА Гепатиты',
    description: 'Показатели anti-HCV И HBs Ag',
    location: '32 поликлиника, 508 кабинет',
    dateNapravlenia: '27.10.2026',
    dateVidachi: '16.11.2026',
    datePoluchenia: '18.11.2026',
    srokDeistviaNapravlenia: ActivePeriod['6 month'],
    //ActivePeriod нету
    referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
    status: 'completed',
  },
  {
    id: 73994,
    title: 'Биохимическое исследование биологического материала (СОЛИС)',
    description: '',
    location: '32 поликлиника, 508 кабинет',
    dateNapravlenia: '27.10.2026',
    dateVidachi: '16.11.2026',
    datePoluchenia: '18.11.2026',
    srokDeistviaNapravlenia: ActivePeriod['6 month'],
    referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
    status: 'completed',
  },
  {
    id: 4868,
    title: 'Направление на исследование биологического материала для диагностики сифилиса',
    description: '7:00-11:30',
    location: '32 поликлиника, 508 кабинет',
    dateNapravlenia: '27.10.2026',
    dateVidachi: '16.11.2026',
    datePoluchenia: '19.11.2026',
    srokDeistviaNapravlenia: ActivePeriod['6 month'],
    doctor: new Doctor('Сысова И.П.', Roles['Vrach-Laboratornoi-Diagnostici'], null),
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
  {
    id: 904634845,
    title: 'Талон направление на госпитализацию',
    description: '4 ГКБ',
    referral: {
      idNapravlenia: ReferralId[0],
      status: Statuses.scheduled,
      date: '20.11.26',
      sourceFacilityName: FacilityType.POLYCLINIC,
      department: Departments[0],
      targetFacilityName: FacilityType.HOSPITAL,
      diagnosisPrimary: 'Смещенная носовая перегородка',
      diagnosisNonPrimary:
        'У пациента посттравматическая деформация наружного носа и перегородки носа, дисфункция носового клапона с обеих сторон' +
        'рекомендована хирургическая санация в учреждении 3-го уровня сложности (РНПЦ"о")',
      reason: 'Консультация специалиста',
    },
    location: '32 поликлиника, 508 кабинет',
    dateNapravlenia: '27.10.2026',
    dateVidachi: '16.11.2026',
    datePoluchenia: '19.11.2026',
    srokDeistviaNapravlenia: ActivePeriod['6 month'],
    doctor: new Doctor(
      'Толмачевец Ольга Алексеевна',
      Roles['HeadOfDepartment'],
      '+375(17)224-64-36',
    ),
    referrer: new Doctor('Лукашевич Ольга Николаевна', Roles.Otolaryngologist, null),
    status: 'completed',
  },
];

export const INITIAL_IT_ITEMS: TodoItem[] = [
  {
    title: 'Создать резюме для Альфа-Банка',
    description: 'До госпитализации',
    location: '-',
    dateNapravlenia: '',
    dateVidachi: '',
    referrer: new Profile('@iscreamaxx', null),
    status: 'completed',
  },
  {
    title: 'Создать резюме для продуктового магазина',
    description: 'До госпитализации',
    location: '-',
    dateNapravlenia: '',
    dateVidachi: '',
    referrer: new Profile(null, null, 'Андрей'),
    status: 'completed',
  },
];
