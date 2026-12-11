export interface TestExecution {
  id: number;
  status: string;
  notes: string | null;
  executedAt: string;
  testCaseId: number;
  testCaseTitle: string;
}