import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssistantsListing } from './assistants-listing';

describe('AssistantsListing', () => {
  let component: AssistantsListing;
  let fixture: ComponentFixture<AssistantsListing>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssistantsListing]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssistantsListing);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
