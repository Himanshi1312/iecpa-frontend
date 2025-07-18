import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommitteeMemberDetail } from './committee-member-detail';

describe('CommitteeMemberDetail', () => {
  let component: CommitteeMemberDetail;
  let fixture: ComponentFixture<CommitteeMemberDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommitteeMemberDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommitteeMemberDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
