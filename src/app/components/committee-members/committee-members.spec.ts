import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommitteeMembers } from './committee-members';

describe('CommitteeMembers', () => {
  let component: CommitteeMembers;
  let fixture: ComponentFixture<CommitteeMembers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommitteeMembers]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommitteeMembers);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
