import { CvGenerator } from "./interfaces/CvGenerator";

export class Profile implements CvGenerator {
  userName: string | null;
  phone: string | null;
  name?: string;
  constructor(userName: string | null, phone: string | null, name?: string) {
    this.name = name;
    this.userName = userName;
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
  createCV(data: any): Blob {
    throw new Error('Method not implemented.');
  }
}