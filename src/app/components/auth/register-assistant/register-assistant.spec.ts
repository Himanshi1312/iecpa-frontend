import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterAssistant } from './register-assistant';

describe('RegisterAssistant', () => {
  let component: RegisterAssistant;
  let fixture: ComponentFixture<RegisterAssistant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterAssistant]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterAssistant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
