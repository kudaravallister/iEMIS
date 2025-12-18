import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private api: ApiService) {}

  getUsers(): Observable<User[]> {
    return this.api.get<User[]>('users');
  }

  getUserById(id: number): Observable<User> {
    return this.api.get<User>(`users/${id}`);
  }

  createUser(user: Partial<User>): Observable<User> {
    return this.api.post<User>('users', user);
  }

  updateUser(id: number, user: Partial<User>): Observable<User> {
    return this.api.put<User>(`users/${id}`, user);
  }

  deleteUser(id: number): Observable<any> {
    return this.api.delete(`users/${id}`);
  }

  changePassword(userId: number, newPassword: string): Observable<any> {
    return this.api.put(`users/${userId}/password`, { newPassword });
  }
}