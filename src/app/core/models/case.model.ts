export interface Case {
  id: number;
  caseNumber: string;
  graveId: number;
  deceasedName: string;
  caseType: 'exhumation' | 'investigation' | 'relocation';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: number;
  assignedToName?: string;
  openedDate: Date;
  closedDate?: Date;
  description: string;
  findings?: string;
  recommendations?: string;
  createdAt: Date;
  createdBy: number;
  createdByName?: string;

  // Additional fields for display
  plotNumber?: string;
  blockNumber?: string;
  nextOfKin?: string;
  contactNumber?: string;
  lastUpdated?: Date;
  
  // New fields from image
  plotType?: 'MPP' | 'SPP' | 'MPP/SPP';
  exhumationDate?: Date;
  exhumationTime?: string;
  relationship?: string;
  serialNumber?: number;
}

export interface CaseFilter {
  status?: string;
  caseType?: string;
  priority?: string;
  dateFrom?: Date;
  dateTo?: Date;
  searchTerm?: string;
  assignedTo?: number;
  limit?: number;
  blockNumber?: string;
  plotNumber?: string;
  plotType?: string; // ADD THIS LINE
}

export interface CaseStats {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
  cancelled: number;
  urgent: number;
}

export interface ExhumationSummary {
  totalCases: number;
  completedToday: number;
  pendingCases: number;
}