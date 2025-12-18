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
}

export interface CaseFilter {
  status?: string;
  caseType?: string;
  priority?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
}