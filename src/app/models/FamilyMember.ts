export interface FamilyMember {
  id: string;
  firstName: string;
  lastName: string;
  maidenName?: string;
  motherId?: string;
  fatherId?: string;
  isUnknown?: boolean;
}