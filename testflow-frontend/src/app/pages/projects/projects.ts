import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../services/project.model';
import { Sidebar } from '../../shared/sidebar/sidebar';

@Component({
  selector: 'app-projects',
  imports: [Sidebar],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {

  projects: Project[] = [];

  loading = true;
  errorMessage = '';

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
}