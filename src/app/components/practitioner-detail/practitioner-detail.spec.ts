import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PractitionerDetail } from './practitioner-detail';

describe('PractitionerDetail', () => {
  let component: PractitionerDetail;
  let fixture: ComponentFixture<PractitionerDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PractitionerDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PractitionerDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
