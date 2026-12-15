import { Roles } from "./constants/Roles";
import { ReferralSender } from "./interfaces/ReferralSender";
import { ReferralRB } from "./ReferralRB";

export class Doctor implements ReferralSender {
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