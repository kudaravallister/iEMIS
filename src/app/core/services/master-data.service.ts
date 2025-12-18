import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Case, CaseFilter } from '../models/case.model';

@Injectable({
  providedIn: 'root'
})
export class MasterDataService {
  constructor(private api: ApiService) {}

  getCases(filters?: CaseFilter): Observable<Case[]> {
    return this.api.get<Case[]>('cases', filters);
  }

  getCaseById(id: number): Observable<Case> {
    return this.api.get<Case>(`cases/${id}`);
  }

  createCase(caseData: Partial<Case>): Observable<Case> {
    const newCase = {
      ...caseData,
      caseNumber: this.generateCaseNumber(),
      openedDate: new Date(),
      status: 'pending',
      createdAt: new Date(),
      createdBy: 1 // Replace with actual user ID
    };
    
    return this.api.post<Case>('cases', newCase);
  }

  updateCase(id: number, updates: Partial<Case>): Observable<Case> {
    return this.api.put<Case>(`cases/${id}`, updates);
  }

  assignCase(caseId: number, userId: number): Observable<Case> {
    return this.api.put<Case>(`cases/${caseId}/assign`, { assignedTo: userId });
  }

  updateCaseStatus(caseId: number, status: string): Observable<Case> {
    return this.api.put<Case>(`cases/${caseId}/status`, { status });
  }

  getCaseStatistics(): Observable<any> {
    return this.api.get('cases/statistics');
  }

  private generateCaseNumber(): string {
    const year = new Date().getFullYear();
    const seq = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `CASE-${year}-${seq}`;
  }
}