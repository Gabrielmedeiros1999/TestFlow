import { Component, signal } from '@angular/core';
import { Dashboard } from './pages/dashboard/dashboard';
import { Projects } from './pages/projects/projects';

@Component({
  imports: [Dashboard, Projects],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('testflow-frontend');
}
