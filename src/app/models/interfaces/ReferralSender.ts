import { ReferralRB } from "../ReferralRB";


//Способность направить на анализы
export interface ReferralSender {
  //Городские клинические больницы БЕЛАРУСИ
  createReferral(patientName: string, tests: Analysis[]): ReferralRB;
}