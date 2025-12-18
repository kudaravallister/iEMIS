export interface MasterData {
  id: number;
  category: string;
  code: string;
  value: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ExhumationData {
  id: number;
  year: number;
  month: number;
  totalExhumations: number;
  completed: number;
  pending: number;
  averageProcessingTime: number;
}

export interface DashboardStats {
  totalGraves: number;
  occupiedGraves: number;
  vacantGraves: number;
  totalCases: number;
  activeCases: number;
  completedCases: number;
  monthlyRegistrations: number;
  monthlyExhumations: number;
}