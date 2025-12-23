import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Grave, GraveRegistrationForm } from '../models/grave.model';

@Injectable({
  providedIn: 'root'
})
export class GraveService {
  constructor(private api: ApiService) {}

  getGraves(params?: any): Observable<Grave[]> {
    return this.api.get<Grave[]>('graves', params);
  }

  getGraveById(id: number): Observable<Grave> {
    return this.api.get<Grave>(`graves/${id}`);
  }

  registerGrave(formData: GraveRegistrationForm): Observable<Grave> {
    const graveData = {
      ...formData,
      graveNumber: formData.section ? this.generateGraveNumber(formData.section) : 'default-value',
      status: 'occupied',
      createdAt: new Date(),
      createdBy: 1 // Replace with actual user ID
    };
    
    return this.api.post<Grave>('graves', graveData);
  }

  updateGrave(id: number, updates: Partial<Grave>): Observable<Grave> {
    return this.api.put<Grave>(`graves/${id}`, updates);
  }

  deleteGrave(id: number): Observable<any> {
    return this.api.delete(`graves/${id}`);
  }

  getGraveStatistics(): Observable<any> {
    return this.api.get('graves/statistics');
  }

  private generateGraveNumber(section: string): string {
    const timestamp = Date.now().toString().slice(-6);
    return `${section.toUpperCase()}-${timestamp}`;
  }
}