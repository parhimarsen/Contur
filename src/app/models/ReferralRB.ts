import { ActivePeriod } from "./constants/ActivePeriod";
import { ReferralId } from "./constants/RefferalId";
import { Statuses } from "./constants/Statuses";
import { FacilityType } from "./enums/FacilityType";

// Точная дата и время приема в РНПЦ (если это уже талон на время)
export interface ReferralRB {
  idNapravlenia: (typeof ReferralId)[number];
  status: (typeof Statuses)[keyof typeof Statuses];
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