import { Component, OnInit, ChangeDetectorRef } from '@angular/core';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary } from '../../services/dashboard.model';
import { DecimalPipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { jsPDF } from 'jspdf';
import { TestExecutionService } from '../../services/test-execution.service';
import { TestExecution } from '../../services/test-execution.model';
import autoTable from 'jspdf-autotable';
import { TestCaseService } from '../../services/test-case.service';
import { TestCase } from '../../services/test-case.model';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../services/project.model';


interface ProjectReport {
  projectId: number;
  projectName: string;
  total: number;
  approved: number;
  failed: number;
  pending: number;
  approvalRate: number;
}
@Component({
  selector: 'app-reports',
  imports: [Sidebar, DecimalPipe, BaseChartDirective, FormsModule, DatePipe],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})

export class Reports implements OnInit { 

  summary: DashboardSummary | null = null;

  loading = true;
  errorMessage = '';
  executions: TestExecution[] = [];
  testCases: TestCase[] = [];
  projects: Project[] = [];
  projectFilterId = '';
  statusFilter = '';
  testCaseFilterId = '';
  startDate = '';
  endDate = '';
  currentPage = 1;
  itemsPerPage = 10;
  sortOrder = 'newest';

  get sortedExecutions(): TestExecution[] {
    return [...this.filteredExecutions].sort((a, b) => {
      switch (this.sortOrder) {
        case 'oldest':
          return new Date(a.executedAt).getTime() -
            new Date(b.executedAt).getTime();

        case 'name':
          return a.testCaseTitle.localeCompare(
            b.testCaseTitle,
            'pt-BR'
          );

        case 'status':
          return a.status.localeCompare(b.status, 'pt-BR');

        case 'newest':
        default:
          return new Date(b.executedAt).getTime() -
            new Date(a.executedAt).getTime();
      }
    });
  }

  get totalPages(): number {
    return Math.ceil(this.filteredExecutions.length / this.itemsPerPage);
  }

  get paginatedExecutions(): TestExecution[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;

    return this.sortedExecutions.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );
  }

  get paginationStart(): number {
    if (this.filteredTotal === 0) return 0;

    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get paginationEnd(): number {
    return Math.min(
      this.currentPage * this.itemsPerPage,
      this.filteredTotal
    );
  }

  get projectReports(): ProjectReport[] {
    return this.projects.map(project => {
      const projectExecutions = this.filteredExecutions.filter(execution => {
        const testCase = this.testCases.find(
          item => item.id === execution.testCaseId
        );

        return testCase?.projectId === project.id;
      });

      const approved = projectExecutions.filter(
        execution => execution.status === 'Aprovado'
      ).length;

      const failed = projectExecutions.filter(
        execution => execution.status === 'Reprovado'
      ).length;

      const pending = projectExecutions.filter(
        execution => execution.status === 'Pendente'
      ).length;

      const total = projectExecutions.length;

      return {
        projectId: project.id,
        projectName: project.name,
        total,
        approved,
        failed,
        pending,
        approvalRate: total > 0 ? (approved / total) * 100 : 0
      };
    });
  }

  get projectPerformanceChartData(): ChartData<'bar', number[], string> {
  return {
    labels: this.projectReports.map(report => report.projectName),
    datasets: [
      {
        label: 'Aprovadas',
        data: this.projectReports.map(report => report.approved),
        backgroundColor: '#16a34a'
      },
      {
        label: 'Reprovadas',
        data: this.projectReports.map(report => report.failed),
        backgroundColor: '#dc2626'
      },
      {
        label: 'Pendentes',
        data: this.projectReports.map(report => report.pending),
        backgroundColor: '#d97706'
      }
    ]
  };
}

  get filteredExecutions(): TestExecution[] {
    if (this.invalidDateRange) {
      return [];
    }

    return this.executions.filter((execution) => {
      const matchesStatus =
        !this.statusFilter ||
        execution.status === this.statusFilter;

      const matchesTestCase =
        !this.testCaseFilterId ||
        execution.testCaseId === Number(this.testCaseFilterId);

      const matchesProject =
        !this.projectFilterId ||
        this.testCases.some(
          testCase =>
            testCase.id === execution.testCaseId &&
            testCase.projectId === Number(this.projectFilterId)
        );

      const executionDate = new Date(execution.executedAt);

      const matchesStartDate =
        !this.startDate ||
        executionDate >= new Date(`${this.startDate}T00:00:00`);

      const matchesEndDate =
        !this.endDate ||
        executionDate <= new Date(`${this.endDate}T23:59:59.999`);

      return (
        matchesStatus &&
        matchesTestCase &&
        matchesProject &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }

  get invalidDateRange(): boolean {
    return !!(
      this.startDate &&
      this.endDate &&
      this.startDate > this.endDate
    );
  }

  get filteredTotal(): number {
    return this.filteredExecutions.length;
  }

  get filteredApproved(): number {
    return this.filteredExecutions.filter(
      execution => execution.status === 'Aprovado'
    ).length;
  }

  get filteredFailed(): number {
    return this.filteredExecutions.filter(
      execution => execution.status === 'Reprovado'
    ).length;
  }

  get filteredPending(): number {
    return this.filteredExecutions.filter(
      execution => execution.status === 'Pendente'
    ).length;
  }

  get filteredApprovalRate(): number {
    if (this.filteredTotal === 0) {
      return 0;
    }

    return (this.filteredApproved / this.filteredTotal) * 100;
  }

  get filteredTestCases(): TestExecution[] {
    const latestExecutions = new Map<number, TestExecution>();

    for (const execution of this.filteredExecutions) {
      const current = latestExecutions.get(execution.testCaseId);

      if (
        !current ||
        new Date(execution.executedAt).getTime() >
          new Date(current.executedAt).getTime() ||
        (
          new Date(execution.executedAt).getTime() ===
            new Date(current.executedAt).getTime() &&
          execution.id > current.id
        )
      ) {
        latestExecutions.set(execution.testCaseId, execution);
      }
    }

    return Array.from(latestExecutions.values());
  }

  get filteredTestCaseTotal(): number {
    return this.filteredTestCases.length;
  }

  get filteredTestCaseApproved(): number {
    return this.filteredTestCases.filter(
      execution => execution.status === 'Aprovado'
    ).length;
  }

  get filteredTestCaseFailed(): number {
    return this.filteredTestCases.filter(
      execution => execution.status === 'Reprovado'
    ).length;
  }

  get filteredTestCasePending(): number {
    return this.filteredTestCases.filter(
      execution => execution.status === 'Pendente'
    ).length;
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.projectFilterId ||
      this.statusFilter ||
      this.testCaseFilterId ||
      this.startDate ||
      this.endDate
    );
  }

  get activeFiltersDescription(): string[] {
    const filters: string[] = [];

    if (this.projectFilterId) {
      const project = this.projects.find(
        p => p.id === Number(this.projectFilterId)
      );

      if (project) {
        filters.push(`Projeto: ${project.name}`);
      }
    }

    if (this.statusFilter) {
      filters.push(`Status: ${this.statusFilter}`);
    }

    if (this.testCaseFilterId) {
      const testCase = this.testCases.find(
        tc => tc.id === Number(this.testCaseFilterId)
      );

      if (testCase) {
        filters.push(`Caso de teste: ${testCase.title}`);
      }
    }

    if (this.startDate) {
      filters.push(`Data inicial: ${this.formatDate(this.startDate)}`);
    }

    if (this.endDate) {
      filters.push(`Data final: ${this.formatDate(this.endDate)}`);
    }

    return filters;
  }

  get filteredChartData(): ChartData<'doughnut', number[], string> {
    return {
      labels: ['Aprovadas', 'Reprovadas', 'Pendentes'],
      datasets: [
        {
          data: [
            this.filteredApproved,
            this.filteredFailed,
            this.filteredPending
          ],
          backgroundColor: ['#16a34a', '#dc2626', '#d97706'],
          borderWidth: 0
        }
      ]
    };
  }

  confirmExport(format: 'PDF' | 'CSV'): boolean {
    const total = this.filteredExecutions.length;

     const filtersDescription = this.hasActiveFilters
    ? this.activeFiltersDescription.join('\n')
    : 'Nenhum filtro aplicado.';

    const message =
    `Você está prestes a exportar um relatório ${format}.\n\n` +
    `Execuções incluídas: ${total}\n\n` +
    `Filtros considerados:\n${filtersDescription}\n\n` +
    `Deseja continuar?`;

    return window.confirm(message);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  projectPerformanceChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          precision: 0
        }
      }
    }
  };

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

  formatDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR');
  }

  getProjectName(execution: TestExecution): string {
    const testCase = this.testCases.find(
      item => item.id === execution.testCaseId
    );

    if (!testCase) {
      return 'Projeto não encontrado';
    }

    const project = this.projects.find(
      item => item.id === testCase.projectId
    );

    return project?.name ?? 'Projeto não encontrado';
  }

  constructor(
    private dashboardService: DashboardService,
    private executionService: TestExecutionService,
    private testCaseService: TestCaseService,
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReport();
  }


  exportCsv(): void {
    if (this.filteredExecutions.length === 0) {
      return;
    }

    const headers = [
      'ID',
      'Caso de teste',
      'Projeto',
      'Status',
      'Observacoes',
      'Data da execucao'
    ];

    const rows = this.sortedExecutions.map((execution) => [
      execution.id,
      execution.testCaseTitle,
      this.getProjectName(execution),
      execution.status,
      execution.notes || 'Sem observacoes',
      new Date(execution.executedAt).toLocaleString('pt-BR')
    ]);

    const summaryRows = [
      ['RELATÓRIO TESTFLOW'],
      ['Total de execuções', String(this.filteredTotal)],
      ['Aprovadas', String(this.filteredApproved)],
      ['Reprovadas', String(this.filteredFailed)],
      ['Pendentes', String(this.filteredPending)],
      ['Taxa de aprovação', `${this.filteredApprovalRate.toFixed(2)}%`],
      ['Data de geração', new Date().toLocaleString('pt-BR')],
      [
        'Filtros aplicados',
        this.hasActiveFilters
          ? this.activeFiltersDescription.join(' | ')
          : 'Nenhum filtro aplicado'
      ],
      [
        'Ordenação',
        this.sortOrder === 'newest' ? 'Mais recentes' :
        this.sortOrder === 'oldest' ? 'Mais antigas' :
        this.sortOrder === 'name' ? 'Nome do caso de teste' :
        'Status'
      ],
      ['']
    ];

    const csvContent = [
      ...summaryRows,
      headers,
      ...rows
    ]
      .map((row) =>
        row
          .map((value) => {
            const escapedValue = String(value)
              .replace(/"/g, '""');

            return `"${escapedValue}"`;
          })
          .join(';')
      )
      .join('\r\n');

    // BOM para preservar acentos no Excel
    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    const date = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
    link.download = `historico-testflow-${date}.csv`;

    link.click();

    URL.revokeObjectURL(url);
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

        // Carregar execuções
        this.executionService.getExecutions().subscribe({
          next: (executions) => {
            this.executions = executions;

            // Carregar casos de teste
            this.testCaseService.getTestCases().subscribe({
              next: (testCases) => {
                this.testCases = testCases;

                // Carregar projetos
                this.projectService.getProjects().subscribe({
                  next: (projects) => {
                    this.projects = projects;

                    this.loading = false;
                    this.cdr.markForCheck();
                  },
                  error: (error) => {
                    console.error('Erro ao carregar projetos:', error);

                    this.errorMessage =
                      'Não foi possível carregar os projetos.';

                    this.loading = false;
                    this.cdr.markForCheck();
                  }
                });
              },
              error: (error) => {
                console.error('Erro ao carregar casos de teste:', error);

                this.errorMessage =
                  'Não foi possível carregar os casos de teste.';

                this.loading = false;
                this.cdr.markForCheck();
              }
            });
          },
          error: (error) => {
            console.error('Erro ao carregar execuções:', error);

            this.errorMessage =
              'Não foi possível carregar o histórico de execuções.';

            this.loading = false;
            this.cdr.markForCheck();
          }
        });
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

    const reportId = `TF-${Date.now()}`;
    const generatedAt = new Date();

    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();

    // Cabeçalho
    doc.setFillColor(17, 24, 39);
    doc.rect(0, 0, pageWidth, 42, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('TestFlow', margin, 19);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Relatorio de qualidade e testes', margin, 29);

    doc.setFontSize(9);
    doc.text(
      `Gerado em: ${generatedAt.toLocaleString('pt-BR')}`,
      margin,
      36
    );

    doc.text(
      `ID do relatorio: ${reportId}`,
      pageWidth - margin,
      36,
      { align: 'right' }
    );

    let y = 52;

    // Filtros aplicados
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Filtros aplicados', margin, y);

    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);

    const selectedProject = this.projects.find(
      (project) => String(project.id) === this.projectFilterId
    );

    const selectedTestCase = this.testCases.find(
      (testCase) => String(testCase.id) === this.testCaseFilterId
    );

    const appliedFilters: string[] = [];

    if (selectedProject) {
      appliedFilters.push(`Projeto: ${selectedProject.name}`);
    }

    if (selectedTestCase) {
      appliedFilters.push(`Caso de teste: ${selectedTestCase.title}`);
    }

    if (this.statusFilter) {
      appliedFilters.push(`Status: ${this.statusFilter}`);
    }

    if (this.startDate) {
      appliedFilters.push(
        `Data inicial: ${new Date(`${this.startDate}T00:00:00`).toLocaleDateString('pt-BR')}`
      );
    }

    if (this.endDate) {
      appliedFilters.push(
        `Data final: ${new Date(`${this.endDate}T00:00:00`).toLocaleDateString('pt-BR')}`
      );
    }

    // Periodo analisado
    const executionDates = this.filteredExecutions
      .map((execution) => new Date(execution.executedAt).getTime())
      .filter((date) => !isNaN(date));

    let analyzedPeriod = 'Sem execucoes no periodo';

    if (executionDates.length > 0) {
      const earliestDate = new Date(Math.min(...executionDates));
      const latestDate = new Date(Math.max(...executionDates));

      analyzedPeriod =
        `${earliestDate.toLocaleDateString('pt-BR')} ate ` +
        `${latestDate.toLocaleDateString('pt-BR')}`;
    }

    if (appliedFilters.length === 0) {
      appliedFilters.push('Nenhum filtro aplicado');
    }

    const filterLines = doc.splitTextToSize(
      appliedFilters.join(' | '),
      pageWidth - margin * 2
    );

    // Ordenacao utilizada
    const sortLabels: Record<string, string> = {
      newest: 'Mais recentes primeiro',
      oldest: 'Mais antigas primeiro',
      name: 'Nome do caso de teste',
      status: 'Status'
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);

    doc.text('Ordenacao:', margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);

    doc.text(
      sortLabels[this.sortOrder] || 'Mais recentes primeiro',
      margin + 22,
      y
    );

    y += 12;

    doc.text(filterLines, margin, y);

    y += filterLines.length * 5 + 5;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Periodo analisado:', margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);

    doc.text(analyzedPeriod, margin + 32, y);

    y += 12;

    const drawCard = (
      x: number,
      yPosition: number,
      title: string,
      value: string,
      color: [number, number, number]
    ) => {
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(x, yPosition, 78, 27, 3, 3, 'F');

      doc.setFillColor(...color);
      doc.rect(x, yPosition, 2, 27, 'F');

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(title, x + 7, yPosition + 9);

      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(value, x + 7, yPosition + 21);
    };

    // Resumo das execuções
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Resumo das execucoes', margin, y);

    y += 8;

    drawCard(margin, y, 'Total de execucoes',
      String(this.filteredTotal), [37, 99, 235]);

    drawCard(margin + 83, y, 'Aprovadas',
      String(this.filteredApproved), [22, 163, 74]);

    drawCard(margin + 166, y, 'Reprovadas',
      String(this.filteredFailed), [220, 38, 38]);

    y += 35;

    drawCard(margin, y, 'Pendentes',
      String(this.filteredPending), [217, 119, 6]);

    drawCard(margin + 83, y, 'Taxa de aprovacao',
      `${this.filteredApprovalRate.toFixed(1)}%`,
      [37, 99, 235]);

    // Resumo dos casos de teste
    y += 48;

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Resumo dos casos de teste', margin, y);

    y += 8;

    drawCard(margin, y, 'Total de casos',
      String(this.filteredTestCaseTotal), [37, 99, 235]);

    drawCard(margin + 83, y, 'Aprovados',
      String(this.filteredTestCaseApproved), [22, 163, 74]);

    drawCard(margin + 166, y, 'Reprovados',
      String(this.filteredTestCaseFailed), [220, 38, 38]);

    y += 35;

    drawCard(margin, y, 'Pendentes',
      String(this.filteredTestCasePending), [217, 119, 6]);

    // Histórico das últimas 10 execuções
    y += 48;

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Historico das ultimas execucoes', margin, y);

    const recentExecutions = this.sortedExecutions;

    const tableRows = recentExecutions.map((execution) => [
      execution.testCaseId,
      execution.testCaseTitle,
      this.getProjectName(execution),
      execution.status,
      execution.notes || 'Sem observacoes',
      new Date(execution.executedAt).toLocaleDateString('pt-BR')
    ]);

    autoTable(doc, {
      startY: y + 7,
      head: [
        ['ID', 'Caso de teste', 'Projeto', 'Resultado', 'Observacoes', 'Data']
      ],
      body: tableRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 3,
        overflow: 'linebreak'
      },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      didParseCell: (data) => {
        if (
          data.section === 'body' &&
          data.column.index === 3
        ) {
          const status = String(data.cell.raw);

          if (status === 'Aprovado') {
            data.cell.styles.textColor = [22, 163, 74];
            data.cell.styles.fontStyle = 'bold';
          } else if (status === 'Reprovado') {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fontStyle = 'bold';
          } else if (status === 'Pendente') {
            data.cell.styles.textColor = [217, 119, 6];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      margin: {
        left: margin,
        right: margin
      }
    });

    // Desempenho por projeto
    let projectY = (doc as any).lastAutoTable.finalY + 15;

    // Verifica se ainda existe espaço na página
    if (projectY > doc.internal.pageSize.getHeight() - 40) {
      doc.addPage();
      projectY = 25;
    }

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);

    doc.text('Desempenho por projeto', margin, projectY);

    const projectRows = this.projectReports.map((project) => [
      project.projectName,
      String(project.total),
      String(project.approved),
      String(project.failed),
      String(project.pending),
      `${project.approvalRate.toFixed(1)}%`
    ]);

    autoTable(doc, {
      startY: projectY + 7,
      head: [[
        'Projeto',
        'Total',
        'Aprovados',
        'Reprovados',
        'Pendentes',
        'Taxa de aprovacao'
      ]],
      body: projectRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 3,
        overflow: 'linebreak'
      },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      didParseCell: (data) => {
        if (data.section !== 'body') {
          return;
        }

        // Aprovados
        if (data.column.index === 2) {
          data.cell.styles.textColor = [22, 163, 74];
          data.cell.styles.fontStyle = 'bold';
        }

        // Reprovados
        if (data.column.index === 3) {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = 'bold';
        }

        // Pendentes
        if (data.column.index === 4) {
          data.cell.styles.textColor = [217, 119, 6];
          data.cell.styles.fontStyle = 'bold';
        }
      },
      margin: {
        left: margin,
        right: margin
      }
    });

    // Analise geral de qualidade
    let analysisY = (doc as any).lastAutoTable.finalY + 15;

    if (analysisY > doc.internal.pageSize.getHeight() - 55) {
      doc.addPage();
      analysisY = 25;
    }

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);

    doc.text('Analise geral de qualidade', margin, analysisY);

    analysisY += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);

    const analysisLines: string[] = [];

    if (this.filteredTotal === 0) {
      analysisLines.push(
        'Nao existem execucoes para os filtros selecionados.'
      );
    } else {
      analysisLines.push(
        `Foram analisadas ${this.filteredTotal} execucoes.`
      );

      analysisLines.push(
        `A taxa de aprovacao foi de ${this.filteredApprovalRate.toFixed(1)}%.`
      );

      if (this.filteredFailed > 0) {
        analysisLines.push(
          `${this.filteredFailed} execucoes foram reprovadas e precisam de atencao.`
        );
      }

      if (this.filteredPending > 0) {
        analysisLines.push(
          `${this.filteredPending} execucoes permanecem pendentes.`
        );
      }

      if (this.filteredFailed === 0 && this.filteredPending === 0) {
        analysisLines.push(
          'Todas as execucoes analisadas foram aprovadas.'
        );
      }
    }

    const analysisText = doc.splitTextToSize(
      analysisLines.join(' '),
      pageWidth - margin * 2
    );

    doc.text(analysisText, margin, analysisY);

    // Rodapé em todas as páginas
    const pageCount = doc.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page);

      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);

      doc.text(
        'TestFlow - Sistema de gerenciamento de testes',
        margin,
        pageHeight - 12
      );

      doc.text(
        `ID: ${reportId}`,
        pageWidth / 2,
        pageHeight - 12,
        { align: 'center' }
      );

      doc.text(
        `Pagina ${page} de ${pageCount}`,
        pageWidth - margin,
        pageHeight - 12,
        { align: 'right' }
      );
    }

    const date = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
    doc.save(`relatorio-testflow-${date}.pdf`);
  }

}