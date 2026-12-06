export interface DashboardSummary {
  totalProjects: number;
  totalTestCases: number;
  pendingTests: number;
  approvedTests: number;
  failedTests: number;
  totalExecutions: number;
  approvalRate: number;
  approvedExecutions: number;
  failedExecutions: number;
  pendingExecutions: number;
  executionApprovalRate: number;
}