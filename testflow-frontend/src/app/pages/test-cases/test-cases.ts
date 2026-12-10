import { Component } from '@angular/core';
import { Sidebar } from '../../shared/sidebar/sidebar';

@Component({
  selector: 'app-test-cases',
  imports: [Sidebar],
  templateUrl: './test-cases.html',
  styleUrl: './test-cases.css'
})
export class TestCases {}