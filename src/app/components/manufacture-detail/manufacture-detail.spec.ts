import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManufactureDetail } from './manufacture-detail';

describe('ManufactureDetail', () => {
  let component: ManufactureDetail;
  let fixture: ComponentFixture<ManufactureDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManufactureDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManufactureDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
