import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../services/project.model';

@Component({
  selector: 'app-test-cases',
  imports: [Sidebar, FormsModule],
  templateUrl: './test-cases.html',
  styleUrl: './test-cases.css'
})
export class TestCases implements OnInit {

  testCases: TestCase[] = [];
  projects: Project[] = [];

  projectFilterId: number | null = null;

  loading = true;
  errorMessage = '';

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
}