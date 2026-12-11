import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { TestExecutionService } from '../../services/test-execution.service';
import { TestExecution } from '../../services/test-execution.model';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';

@Component({
  selector: 'app-test-executions',
  imports: [Sidebar, FormsModule, DatePipe],
  templateUrl: './test-executions.html',
  styleUrl: './test-executions.css'
})
export class TestExecutions implements OnInit {

  executions: TestExecution[] = [];
  testCases: TestCase[] = [];

  testCaseFilterId: number | null = null;

  loading = true;
  errorMessage = '';

  constructor(
    private executionService: TestExecutionService,
    private testCaseService: TestCaseService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTestCases();
  }

  loadTestCases(): void {
    this.testCaseService.getTestCases().subscribe({
      next: (data) => {
        this.testCases = data;
        this.loadExecutions();
      },
      error: (error) => {
        console.error('Erro ao carregar casos de teste:', error);
        this.errorMessage = 'Não foi possível carregar os casos de teste.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  loadExecutions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.executionService.getExecutions(
      this.testCaseFilterId ?? undefined
    ).subscribe({
      next: (data) => {
        this.executions = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar execuções:', error);
        this.errorMessage = 'Não foi possível carregar as execuções.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  onTestCaseChange(testCaseId: number | null): void {
    this.testCaseFilterId = testCaseId;
    this.loadExecutions();
  }
}