import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../services/project.model';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, FormsModule, Sidebar],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {

  projects: Project[] = [];

  loading = true;
  errorMessage = '';

  showForm = false;
  saving = false;

  projectName = '';
  projectDescription = '';

  formError = '';

  constructor(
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
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar projetos:', error);
        this.errorMessage = 'Não foi possível carregar os projetos.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openForm(): void {
    this.showForm = true;
    this.formError = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.projectName = '';
    this.projectDescription = '';
    this.formError = '';
  }

  createProject(): void {
    if (!this.projectName.trim()) {
      this.formError = 'O nome do projeto é obrigatório.';
      return;
    }

    if (this.projectName.trim().length > 100) {
      this.formError = 'O nome deve ter no máximo 100 caracteres.';
      return;
    }

    if (this.projectDescription.length > 500) {
      this.formError = 'A descrição deve ter no máximo 500 caracteres.';
      return;
    }

    this.saving = true;
    this.formError = '';

    this.projectService.createProject({
      name: this.projectName.trim(),
      description: this.projectDescription.trim() || null
    }).subscribe({
      next: (project) => {
        this.projects = [...this.projects, project];
        this.saving = false;
        this.closeForm();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao cadastrar projeto:', error);

        this.formError = 'Não foi possível cadastrar o projeto.';
        this.saving = false;

        this.cdr.markForCheck();
      }
    });
  }
}