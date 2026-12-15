
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../services/dashboard.model';
import { DecimalPipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-reports',
  imports: [Sidebar, DecimalPipe, BaseChartDirective],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  summary: DashboardSummary | null = null;

  loading = true;
  errorMessage = '';

  executionChartData: ChartData<'doughnut', number[], string> = {
    labels: ['Aprovadas', 'Reprovadas', 'Pendentes'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#16a34a', '#dc2626', '#d97706'],
        borderWidth: 0
      }
    ]
  };

  executionChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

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

        this.executionChartData = {
          labels: ['Aprovadas', 'Reprovadas', 'Pendentes'],
          datasets: [
            {
              data: [
                data.approvedExecutions,
                data.failedExecutions,
                data.pendingExecutions
              ],
              backgroundColor: ['#16a34a', '#dc2626', '#d97706'],
              borderWidth: 0
            }
          ]
        };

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
