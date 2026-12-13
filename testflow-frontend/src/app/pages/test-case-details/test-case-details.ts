
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';
import { DatePipe } from '@angular/common';
import { TestExecutionService } from '../../services/test-execution.service';
import { TestExecution } from '../../services/test-execution.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-test-case-details',
  imports: [Sidebar, RouterLink, DatePipe, FormsModule],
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
  showExecutionForm = false;
  savingExecution = false;
  newExecutionStatus = 'Aprovado';
  newExecutionNotes = '';
  newExecutionError = '';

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

    openExecutionForm(): void {
    this.showExecutionForm = true;
    this.newExecutionStatus = 'Aprovado';
    this.newExecutionNotes = '';
    this.newExecutionError = '';
  }

  closeExecutionForm(): void {
    this.showExecutionForm = false;
    this.newExecutionStatus = 'Aprovado';
    this.newExecutionNotes = '';
    this.newExecutionError = '';
  }

  createExecution(): void {
    if (!this.testCase) {
      return;
    }

    if (!['Pendente', 'Aprovado', 'Reprovado'].includes(this.newExecutionStatus)) {
      this.newExecutionError = 'Selecione um status válido.';
      return;
    }

    if (this.newExecutionNotes.trim().length > 1000) {
      this.newExecutionError = 'As observações devem ter no máximo 1000 caracteres.';
      return;
    }

    const execution = {
      testCaseId: this.testCase.id,
      status: this.newExecutionStatus,
      notes: this.newExecutionNotes.trim() || null
    };

    this.savingExecution = true;
    this.newExecutionError = '';

    this.executionService.createExecution(execution).subscribe({
      next: () => {
        this.savingExecution = false;
        this.closeExecutionForm();
        this.loadExecutions(this.testCase!.id);

        // Atualiza o status exibido nos detalhes.
        this.loadTestCase(this.testCase!.id);

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao registrar execução:', error);

        this.newExecutionError =
          error.error?.message || 'Não foi possível registrar a execução.';

        this.savingExecution = false;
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
