export type ReferralStatus = 'issued' | 'scheduled' | 'completed' | 'cancelled';

export interface Referral {
  id: string;
  status: ReferralStatus;
  issuedAt: string;
  validUntil?: string;
  sourceFacility: {
    name: string;
    department?: string;
  };
  targetFacility: {
    name: string;
    officeNumber?: string;
  };
  diagnosisCode?: string;
  reason: string;
  appointmentTime?: Date;
  attachedResults?: string[];
  notes?: string;
}
