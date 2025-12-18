import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  get<T>(endpoint: string, params?: any): Observable<T> {
    const options = {
      headers: this.getHeaders(),
      params: this.toHttpParams(params)
    };
    
    if (environment.mockApi) {
      return this.getMockData<T>(endpoint);
    }
    
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`, options)
      .pipe(
        catchError(this.handleError)
      );
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    if (environment.mockApi) {
      return this.postMockData<T>(endpoint, data);
    }
    
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, data, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    if (environment.mockApi) {
      return this.putMockData<T>(endpoint, data);
    }
    
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, data, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  delete<T>(endpoint: string): Observable<T> {
    if (environment.mockApi) {
      return this.deleteMockData<T>(endpoint);
    }
    
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  private toHttpParams(params: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }
    return httpParams;
  }

  private getMockData<T>(endpoint: string): Observable<T> {
    const mockFile = endpoint.split('/')[0];
    return this.http.get<T>(`assets/mock-api/${mockFile}.json`);
  }

  private postMockData<T>(endpoint: string, data: any): Observable<T> {
    console.log('Mock POST:', endpoint, data);
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ ...data, id: Date.now() } as any);
        observer.complete();
      }, 500);
    });
  }

  private putMockData<T>(endpoint: string, data: any): Observable<T> {
    console.log('Mock PUT:', endpoint, data);
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(data);
        observer.complete();
      }, 500);
    });
  }

  private deleteMockData<T>(endpoint: string): Observable<T> {
    console.log('Mock DELETE:', endpoint);
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ success: true } as any);
        observer.complete();
      }, 500);
    });
  }

  private handleError(error: any) {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}