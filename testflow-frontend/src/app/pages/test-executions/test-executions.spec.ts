import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestExecutions } from './test-executions';

describe('TestExecutions', () => {
  let component: TestExecutions;
  let fixture: ComponentFixture<TestExecutions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestExecutions],
    }).compileComponents();

    fixture = TestBed.createComponent(TestExecutions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
