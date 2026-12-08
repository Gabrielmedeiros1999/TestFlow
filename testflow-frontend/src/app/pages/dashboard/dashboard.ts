
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../services/dashboard.model';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { RouterLink,  RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  imports: [BaseChartDirective, RouterLink,  RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  summary: DashboardSummary | null = null;

  loading = true;
  errorMessage = '';

  testCasesChartData: ChartData<'doughnut'> = {
    labels: ['Pendentes', 'Aprovados', 'Reprovados'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#f59e0b', '#22c55e', '#ef4444'],
        hoverOffset: 4
      }
    ]
  };

  testCasesChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  executionChartData: ChartData<'doughnut'> = {
  labels: ['Pendentes', 'Aprovadas', 'Reprovadas'],
  datasets: [
    {
      data: [0, 0, 0],
      backgroundColor: ['#f59e0b', '#22c55e', '#ef4444'],
      hoverOffset: 4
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
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary = data;

        this.testCasesChartData = {
          labels: ['Pendentes', 'Aprovados', 'Reprovados'],
          datasets: [
            {
              data: [
                data.pendingTests,
                data.approvedTests,
                data.failedTests
              ],
              backgroundColor: ['#f59e0b', '#22c55e', '#ef4444'],
              hoverOffset: 4
            }
          ]
        };

        this.executionChartData = {
          labels: ['Pendentes', 'Aprovadas', 'Reprovadas'],
          datasets: [
            {
              data: [
                data.pendingExecutions,
                data.approvedExecutions,
                data.failedExecutions
              ],
              backgroundColor: ['#f59e0b', '#22c55e', '#ef4444'],
              hoverOffset: 4
            }
          ]
        };

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar dashboard:', error);

        this.errorMessage = 'Não foi possível carregar os dados.';
        this.loading = false;

        this.cdr.markForCheck();
      }
    });
  }
}
