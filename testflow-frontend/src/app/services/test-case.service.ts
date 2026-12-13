import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TestCase } from './test-case.model';

@Injectable({
  providedIn: 'root'
})
export class TestCaseService {

  private apiUrl = 'http://localhost:5067/api/TestCases';

  constructor(private http: HttpClient) {}
 
  getTestCases(projectId?: number): Observable<TestCase[]> {
    let params = new HttpParams();
    
    if (projectId !== undefined) {
      params = params.set('projectId', projectId);
    }
    
    return this.http.get<TestCase[]>(this.apiUrl, { params });
  }
  
  getTestCaseById(id: number): Observable<TestCase> {
    return this.http.get<TestCase>(`${this.apiUrl}/${id}`);
  }
  createTestCase(testCase: Omit<TestCase, 'id'>): Observable<TestCase> {
    return this.http.post<TestCase>(this.apiUrl, testCase);
  }

  updateTestCase(
    id: number,
    testCase: Omit<TestCase, 'id'>
  ): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, {
      id,
      ...testCase
    });
  }

  deleteTestCase(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}