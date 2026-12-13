import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestCaseDetails } from './test-case-details';

describe('TestCaseDetails', () => {
  let component: TestCaseDetails;
  let fixture: ComponentFixture<TestCaseDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestCaseDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(TestCaseDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
