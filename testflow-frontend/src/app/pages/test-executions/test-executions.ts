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

  get filteredExecutions(): TestExecution[] {
    if (!this.statusFilter) {
      return this.executions;
    }

    return this.executions.filter(
      execution => execution.status === this.statusFilter
    );
  }

  testCaseFilterId: number | null = null;
  statusFilter = '';

  loading = true;
  errorMessage = '';

  showForm = false;
  saving = false;
  formError = '';

  selectedTestCaseId: number | null = null;
  selectedStatus = 'Aprovado';
  notes = '';

  editingExecutionId: number | null = null;
  editStatus = 'Aprovado';
  editNotes = '';
  editError = '';
  updating = false;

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

  openForm(): void {
    this.showForm = true;
    this.formError = '';
    this.selectedTestCaseId = this.testCaseFilterId;
    this.selectedStatus = 'Aprovado';
    this.notes = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedTestCaseId = null;
    this.selectedStatus = 'Aprovado';
    this.notes = '';
    this.formError = '';
  }

  createExecution(): void {
    if (this.selectedTestCaseId === null) {
      this.formError = 'Selecione um caso de teste.';
      return;
    }

    if (!['Pendente', 'Aprovado', 'Reprovado'].includes(this.selectedStatus)) {
      this.formError = 'Selecione um status válido.';
      return;
    }

    if (this.notes.trim().length > 1000) {
      this.formError = 'As observações devem ter no máximo 1000 caracteres.';
      return;
    }

    const newExecution = {
      testCaseId: this.selectedTestCaseId,
      status: this.selectedStatus,
      notes: this.notes.trim() || null
    };

    this.saving = true;
    this.formError = '';

    this.executionService.createExecution(newExecution).subscribe({
      next: () => {
        this.saving = false;
        this.closeForm();
        this.loadExecutions();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao registrar execução:', error);

        this.formError =
          error.error?.message ||
          'Não foi possível registrar a execução.';

        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }

    openEditForm(execution: TestExecution): void {
    this.editingExecutionId = execution.id;
    this.editStatus = execution.status;
    this.editNotes = execution.notes ?? '';
    this.editError = '';
  }

  closeEditForm(): void {
    this.editingExecutionId = null;
    this.editStatus = 'Aprovado';
    this.editNotes = '';
    this.editError = '';
  }

  updateExecution(): void {
    if (this.editingExecutionId === null) {
      return;
    }

    if (!['Pendente', 'Aprovado', 'Reprovado'].includes(this.editStatus)) {
      this.editError = 'Selecione um status válido.';
      return;
    }

    if (this.editNotes.trim().length > 1000) {
      this.editError = 'As observações devem ter no máximo 1000 caracteres.';
      return;
    }

    const updatedExecution = {
      status: this.editStatus,
      notes: this.editNotes.trim() || null
    };

    this.updating = true;
    this.editError = '';

    this.executionService
      .updateExecution(this.editingExecutionId, updatedExecution)
      .subscribe({
        next: () => {
          this.updating = false;
          this.closeEditForm();
          this.loadExecutions();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Erro ao atualizar execução:', error);

          this.editError =
            error.error?.message || 'Não foi possível atualizar a execução.';

          this.updating = false;
          this.cdr.markForCheck();
        }
      });
  }

  deleteExecution(execution: TestExecution): void {
    const confirmed = window.confirm(
      `Deseja realmente excluir a execução #${execution.id}?`
    );

    if (!confirmed) {
      return;
    }

    this.executionService.deleteExecution(execution.id).subscribe({
      next: () => {
        if (this.editingExecutionId === execution.id) {
          this.closeEditForm();
        }

        this.loadExecutions();
      },
      error: (error) => {
        console.error('Erro ao excluir execução:', error);

        this.errorMessage =
          error.error?.message || 'Não foi possível excluir a execução.';

        this.cdr.markForCheck();
      }
    });
  }
}