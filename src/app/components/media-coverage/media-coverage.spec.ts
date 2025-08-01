import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaCoverage } from './media-coverage';

describe('MediaCoverage', () => {
  let component: MediaCoverage;
  let fixture: ComponentFixture<MediaCoverage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaCoverage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaCoverage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
