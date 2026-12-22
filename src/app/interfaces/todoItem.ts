import { ActivePeriod } from "../models/constants/ActivePeriod";
import { Doctor } from "../models/Doctor";
import { CvGenerator } from "../models/interfaces/CvGenerator";
import { ReferralSender } from "../models/interfaces/ReferralSender";
import { ReferralRB } from "../models/ReferralRB";

export interface TodoItem {
  id?: number;
  articul?: string;
  title: string;
  description: string;
  referral?: ReferralRB;
  location: string;
  dateNapravlenia: string;
  datePoluchenia?: string;
  dateVidachi: string;
  srokDeistviaNapravlenia?: (typeof ActivePeriod)[keyof typeof ActivePeriod];
  activePeriod?: (typeof ActivePeriod)[keyof typeof ActivePeriod];
  referrer: ReferralSender | CvGenerator;
  doctor?: Doctor;
  isRepeat?: 'pervichnoe' | 'povtornoe';
  //Todo статус прямолинеен, отвечает только за мои личные действия
  status: 'completed' | 'closed' | 'paused' | 'issued';
}