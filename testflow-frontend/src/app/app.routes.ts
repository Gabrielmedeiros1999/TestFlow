import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Projects } from './pages/projects/projects';
import { TestCases } from './pages/test-cases/test-cases';
import { TestExecutions } from './pages/test-executions/test-executions';
import { TestCaseDetails } from './pages/test-case-details/test-case-details';
import { Reports } from './pages/reports/reports';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'projects', component: Projects },
  { path: 'test-cases', component: TestCases },
  { path: 'test-executions', component: TestExecutions },
  { path: 'test-cases/:id', component: TestCaseDetails },
  { path: 'reports', component: Reports},
  { path: '**', redirectTo: '' }
];