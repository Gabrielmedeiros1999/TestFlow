
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';
import { DatePipe } from '@angular/common';
import { TestExecutionService } from '../../services/test-execution.service';
import { TestExecution } from '../../services/test-execution.model';

@Component({
  selector: 'app-test-case-details',
  imports: [Sidebar, RouterLink, DatePipe],
  templateUrl: './test-case-details.html',
  styleUrl: './test-case-details.css'
})
export class TestCaseDetails implements OnInit {
  testCase: TestCase | null = null;
  executions: TestExecution[] = [];
  loadingExecutions = true;
  executionError = '';
  loading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private testCaseService: TestCaseService,
    private executionService: TestExecutionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Identificador do caso de teste inválido.';
      this.loading = false;
      return;
    }

    this.loadTestCase(id);
  }

  loadTestCase(id: number): void {
    this.testCaseService.getTestCaseById(id).subscribe({
      next: (data) => {
        this.testCase = data;
        this.loading = false;
        this.loadExecutions(id);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar caso de teste:', error);

        this.errorMessage =
          error.status === 404
            ? 'Caso de teste não encontrado.'
            : 'Não foi possível carregar os detalhes do caso de teste.';

        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

    loadExecutions(testCaseId: number): void {
      this.loadingExecutions = true;
      this.executionError = '';

      this.executionService.getExecutions(testCaseId).subscribe({
        next: (data) => {
          this.executions = data;
          this.loadingExecutions = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Erro ao carregar histórico:', error);
          this.executionError = 'Não foi possível carregar o histórico de execuções.';
          this.loadingExecutions = false;
          this.cdr.markForCheck();
        }
      });
    }
}
