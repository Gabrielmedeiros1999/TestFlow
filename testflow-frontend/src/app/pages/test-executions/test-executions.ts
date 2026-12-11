import { Component } from '@angular/core';
import { Sidebar } from '../../shared/sidebar/sidebar';

@Component({
  selector: 'app-test-executions',
  imports: [Sidebar],
  templateUrl: './test-executions.html',
  styleUrl: './test-executions.css'
})
export class TestExecutions {}