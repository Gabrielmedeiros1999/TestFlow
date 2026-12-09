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

  editingProjectId: number | null = null;
  deletingProjectId: number | null = null;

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
    this.editingProjectId = null;
    this.projectName = '';
    this.projectDescription = '';
    this.formError = '';
    this.showForm = true;
  }

  editProject(project: Project): void {
    this.editingProjectId = project.id;
    this.projectName = project.name;
    this.projectDescription = project.description ?? '';
    this.formError = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProjectId = null;
    this.projectName = '';
    this.projectDescription = '';
    this.formError = '';
  }

  deleteProject(project: Project): void {
  const confirmed = window.confirm(
    `Tem certeza que deseja excluir o projeto "${project.name}"?`
  );

  if (!confirmed) {
    return;
  }

  this.deletingProjectId = project.id;

  this.projectService.deleteProject(project.id).subscribe({
    next: () => {
      this.projects = this.projects.filter(
        item => item.id !== project.id
      );

      this.deletingProjectId = null;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Erro ao excluir projeto:', error);

      this.deletingProjectId = null;

      if (error.status === 400) {
        this.formError =
          'Não é possível excluir um projeto que possui casos de teste.';
      } else {
        this.formError = 'Não foi possível excluir o projeto.';
      }

      this.cdr.markForCheck();
    }
  });
}

  createProject(): void {
    const name = this.projectName.trim();
    const description = this.projectDescription.trim();

    if (!name) {
      this.formError = 'O nome do projeto é obrigatório.';
      return;
    }

    if (name.length > 100) {
      this.formError = 'O nome deve ter no máximo 100 caracteres.';
      return;
    }

    if (description.length > 500) {
      this.formError = 'A descrição deve ter no máximo 500 caracteres.';
      return;
    }

    this.saving = true;
    this.formError = '';

    const projectData = {
      name,
      description: description || null
    };

    if (this.editingProjectId !== null) {
      const projectId = this.editingProjectId;

      this.projectService.updateProject(
        projectId,
        projectData
      ).subscribe({
        next: () => {
          this.projects = this.projects.map(project =>
            project.id === projectId
              ? { id: projectId, ...projectData }
              : project
          );

          this.saving = false;
          this.closeForm();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Erro ao atualizar projeto:', error);

          this.formError = 'Não foi possível atualizar o projeto.';
          this.saving = false;

          this.cdr.markForCheck();
        }
      });

    } else {
      this.projectService.createProject(projectData).subscribe({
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
}