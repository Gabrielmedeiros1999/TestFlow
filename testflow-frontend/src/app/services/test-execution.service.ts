
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TestExecution } from './test-execution.model';

@Injectable({ providedIn: 'root' })
export class TestExecutionService {
  private apiUrl = 'http://localhost:5067/api/TestExecutions';

  constructor(private http: HttpClient) {}

  getExecutions(testCaseId?: number): Observable<TestExecution[]> {
    let params = new HttpParams();

    if (testCaseId !== undefined) {
      params = params.set('testCaseId', testCaseId);
    }

    return this.http.get<TestExecution[]>(this.apiUrl, { params });
  }

  createExecution(
    execution: Omit<TestExecution, 'id' | 'executedAt' | 'testCaseTitle'>
  ): Observable<TestExecution> {
    return this.http.post<TestExecution>(this.apiUrl, execution);
  }

  updateExecution(
    id: number,
    execution: { status: string; notes: string | null }
  ): Observable<TestExecution> {
    return this.http.put<TestExecution>(`${this.apiUrl}/${id}`, execution);
  }

  deleteExecution(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
