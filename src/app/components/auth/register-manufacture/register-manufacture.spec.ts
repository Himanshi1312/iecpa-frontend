import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterManufacture } from './register-manufacture';

describe('RegisterManufacture', () => {
  let component: RegisterManufacture;
  let fixture: ComponentFixture<RegisterManufacture>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterManufacture]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterManufacture);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
