export interface Grave {
  id: number;
  graveNumber: string;
  section: string;
  plotNumber: string;
  deceasedName: string;
  dateOfDeath: Date | string;
  dateOfBurial: Date | string;
  age: number;
  gender: 'male' | 'female' | 'other';
  causeOfDeath: string;
  nextOfKin: string;
  contactNumber: string;
  address: string;
  status: 'occupied' | 'vacant' | 'reserved';
  latitude?: number;
  longitude?: number;
  notes?: string;
  createdAt: Date;
  createdBy: number;
  lastModified: Date;

  block: string;
  plot: string;
  doe: string; // Date of death (formatted string)
  nameOfDeceased: string;
  nameOfNok: string; // Next of Kin
  relationship: string;
  contact: string;
}

export interface GraveRegistrationForm {
  block: string;
  plot: string;
  doe: string; // Use string format for consistency
  nameOfDeceased: string;
  nameOfNok: string;
  relationship: string;
  contact: string;
  
  // Optional: Add other fields if needed
  deceasedName?: string;
  dateOfDeath?: Date;
  dateOfBurial?: Date;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  causeOfDeath?: string;
  nextOfKin?: string;
  contactNumber?: string;
  address?: string;
  section?: string;
  plotNumber?: string;
  notes?: string;
}

export const RELATIONSHIPS = [
  'Brother',
  'Sister',
  'Father',
  'Mother',
  'Son',
  'Daughter',
  'Wife',
  'Husband',
  'Other'
] as const;