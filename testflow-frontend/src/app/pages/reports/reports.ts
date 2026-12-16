
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../services/dashboard.model';
import { DecimalPipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { jsPDF } from 'jspdf';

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
  exportPdf(): void {
    if (!this.summary) {
      return;
    }

    const doc = new jsPDF();

    const margin = 20;
    let y = 20;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('TestFlow - Relatorio de Testes', margin, y);

    y += 12;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(
      `Data de geracao: ${new Date().toLocaleDateString('pt-BR')}`,
      margin,
      y
    );

    y += 18;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Resumo das execucoes', margin, y);

    y += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    doc.text(
      `Total de execucoes: ${this.summary.totalExecutions}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Aprovadas: ${this.summary.approvedExecutions}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Reprovadas: ${this.summary.failedExecutions}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Pendentes: ${this.summary.pendingExecutions}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Taxa de aprovacao: ${this.summary.executionApprovalRate.toFixed(1)}%`,
      margin,
      y
    );

    y += 18;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Resumo dos casos de teste', margin, y);

    y += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    doc.text(
      `Total de casos: ${this.summary.totalTestCases}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Aprovados: ${this.summary.approvedTests}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Reprovados: ${this.summary.failedTests}`,
      margin,
      y
    );
    y += 8;

    doc.text(
      `Pendentes: ${this.summary.pendingTests}`,
      margin,
      y
    );

    doc.save('relatorio-testflow.pdf');
  }
}
