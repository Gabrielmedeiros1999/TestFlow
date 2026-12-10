import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Projects } from './pages/projects/projects';
import { TestCases } from './pages/test-cases/test-cases';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'projects', component: Projects },
  { path: 'test-cases', component: TestCases },
  { path: '**', redirectTo: '' }
];