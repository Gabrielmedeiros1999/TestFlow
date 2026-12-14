import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../services/project.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-test-cases',
  imports: [Sidebar, FormsModule, RouterLink],
  templateUrl: './test-cases.html',
  styleUrl: './test-cases.css'
})
export class TestCases implements OnInit {

  testCases: TestCase[] = [];
  projects: Project[] = [];
  searchTerm = '';

  get filteredTestCases(): TestCase[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.testCases;
    }

    return this.testCases.filter(testCase =>
      testCase.title.toLowerCase().includes(search)
    );
  }

  projectFilterId: number | null = null;

  loading = true;
  errorMessage = '';

  showForm = false;
  saving = false;
  formError = '';

  editingTestCaseId: number | null = null;
  deletingTestCaseId: number | null = null;
  actionMessage = '';

  title = '';
  description = '';
  preconditions = '';
  steps = '';
  expectedResult = '';
  selectedProjectId: number | null = null;

  constructor(
    private testCaseService: TestCaseService,
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.loadTestCases();
      },
      error: (error) => {
        console.error('Erro ao carregar projetos:', error);
        this.errorMessage = 'Não foi possível carregar os projetos.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  loadTestCases(): void {
    this.loading = true;
    this.errorMessage = '';

    this.testCaseService.getTestCases(this.projectFilterId ?? undefined)
      .subscribe({
        next: (data) => {
          this.testCases = data;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Erro ao carregar casos de teste:', error);
          this.errorMessage = 'Não foi possível carregar os casos de teste.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  onProjectChange(projectId: number | null): void {
    this.projectFilterId = projectId;
    this.loadTestCases();
  }

openForm(): void {
  this.showForm = true;
  this.formError = '';
  this.editingTestCaseId = null;
  this.selectedProjectId = this.projectFilterId;
}

editTestCase(testCase: TestCase): void {
  this.showForm = true;
  this.formError = '';
  this.actionMessage = '';

  this.editingTestCaseId = testCase.id;

  this.title = testCase.title;
  this.description = testCase.description ?? '';
  this.preconditions = testCase.preconditions ?? '';
  this.steps = testCase.steps;
  this.expectedResult = testCase.expectedResult;
  this.selectedProjectId = testCase.projectId;
}

closeForm(): void {
  this.showForm = false;

  this.editingTestCaseId = null;

  this.title = '';
  this.description = '';
  this.preconditions = '';
  this.steps = '';
  this.expectedResult = '';
  this.selectedProjectId = null;

  this.formError = '';
}

deleteTestCase(testCase: TestCase): void {
  const confirmed = window.confirm(
    `Deseja realmente excluir o caso de teste "${testCase.title}"?`
  );

  if (!confirmed) {
    return;
  }

  this.deletingTestCaseId = testCase.id;
  this.actionMessage = '';

  this.testCaseService.deleteTestCase(testCase.id).subscribe({
    next: () => {
      this.testCases = this.testCases.filter(
        tc => tc.id !== testCase.id
      );

      this.deletingTestCaseId = null;
      this.actionMessage = 'Caso de teste excluído com sucesso.';

      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Erro ao excluir caso de teste:', error);

      this.deletingTestCaseId = null;
      this.actionMessage =
        error.error?.message ||
        'Não foi possível excluir o caso de teste.';

      this.cdr.markForCheck();
    }
  });
}

  createTestCase(): void {
    const cleanTitle = this.title.trim();
    const cleanSteps = this.steps.trim();
    const cleanExpectedResult = this.expectedResult.trim();

    if (!cleanTitle || !cleanSteps || !cleanExpectedResult) {
      this.formError = 'Preencha o título, os passos e o resultado esperado.';
      return;
    }

    if (cleanTitle.length > 150) {
      this.formError = 'O título deve ter no máximo 150 caracteres.';
      return;
    }

    if (this.description.trim().length > 1000) {
      this.formError = 'A descrição deve ter no máximo 1000 caracteres.';
      return;
    }

    if (this.preconditions.trim().length > 1000) {
      this.formError = 'As pré-condições devem ter no máximo 1000 caracteres.';
      return;
    }

    if (this.selectedProjectId === null) {
      this.formError = 'Selecione um projeto para o caso de teste.';
      return;
    }

    const testCaseData: Omit<TestCase, 'id'> = {
      title: cleanTitle,
      description: this.description.trim() || null,
      preconditions: this.preconditions.trim() || null,
      steps: cleanSteps,
      expectedResult: cleanExpectedResult,
      status: this.editingTestCaseId !== null
        ? this.testCases.find(tc => tc.id === this.editingTestCaseId)?.status ?? 'Pendente'
        : 'Pendente',
      projectId: this.selectedProjectId
    };

    this.saving = true;
    this.formError = '';

    if (this.editingTestCaseId !== null) {
      const id = this.editingTestCaseId;

      this.testCaseService.updateTestCase(id, testCaseData).subscribe({
        next: () => {
          this.testCases = this.testCases
            .filter(tc => tc.id !== id || tc.projectId === testCaseData.projectId)
            .map(tc => tc.id === id ? { id, ...testCaseData } : tc);

          this.saving = false;
          this.closeForm();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Erro ao atualizar caso de teste:', error);

          this.formError =
            error.error?.message ||
            'Não foi possível atualizar o caso de teste.';

          this.saving = false;
          this.cdr.markForCheck();
        }
      });

      return;
    }

    this.testCaseService.createTestCase(testCaseData).subscribe({
      next: (createdTestCase) => {
        if (
          this.projectFilterId === null ||
          this.projectFilterId === createdTestCase.projectId
        ) {
          this.testCases = [...this.testCases, createdTestCase];
        }

        this.saving = false;
        this.closeForm();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao cadastrar caso de teste:', error);

        this.formError =
          error.error?.message ||
          'Não foi possível cadastrar o caso de teste.';

        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }
}