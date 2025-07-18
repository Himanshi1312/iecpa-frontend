import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Practitioners } from './practitioners';

describe('Practitioners', () => {
  let component: Practitioners;
  let fixture: ComponentFixture<Practitioners>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Practitioners]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Practitioners);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
