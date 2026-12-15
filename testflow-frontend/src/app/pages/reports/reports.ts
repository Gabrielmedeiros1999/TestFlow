
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../services/dashboard.model';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-reports',
  imports: [Sidebar, DecimalPipe],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  summary: DashboardSummary | null = null;

  loading = true;
  errorMessage = '';

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar relatório:', error);

        this.errorMessage =
          'Não foi possível carregar os dados do relatório.';

        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
