import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterPractitioner } from './register-practitioner';

describe('RegisterPractitioner', () => {
  let component: RegisterPractitioner;
  let fixture: ComponentFixture<RegisterPractitioner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterPractitioner]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterPractitioner);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
