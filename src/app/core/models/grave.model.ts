export interface Grave {
  id: number;
  graveNumber: string;
  section: string;
  plotNumber: string;
  deceasedName: string;
  dateOfDeath: Date;
  dateOfBurial: Date;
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
}

export interface GraveRegistrationForm {
  deceasedName: string;
  dateOfDeath: Date;
  dateOfBurial: Date;
  age: number;
  gender: 'male' | 'female' | 'other';
  causeOfDeath: string;
  nextOfKin: string;
  contactNumber: string;
  address: string;
  section: string;
  plotNumber: string;
  notes?: string;
}