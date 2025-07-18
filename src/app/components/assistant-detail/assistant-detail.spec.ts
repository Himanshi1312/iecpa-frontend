import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssistantDetail } from './assistant-detail';

describe('AssistantDetail', () => {
  let component: AssistantDetail;
  let fixture: ComponentFixture<AssistantDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssistantDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssistantDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
