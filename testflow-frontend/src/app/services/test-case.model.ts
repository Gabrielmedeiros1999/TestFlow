export interface TestCase {
  id: number;
  title: string;
  description: string | null;
  preconditions: string | null;
  steps: string;
  expectedResult: string;
  status: string;
  projectId: number;
}