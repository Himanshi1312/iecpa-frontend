import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpertInterview } from './expert-interview';

describe('ExpertInterview', () => {
  let component: ExpertInterview;
  let fixture: ComponentFixture<ExpertInterview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpertInterview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExpertInterview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
