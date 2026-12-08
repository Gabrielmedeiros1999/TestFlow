import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Projects } from './pages/projects/projects';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard
  },
  {
    path: 'projects',
    component: Projects
  },
  {
    path: '**',
    redirectTo: ''
  }
];