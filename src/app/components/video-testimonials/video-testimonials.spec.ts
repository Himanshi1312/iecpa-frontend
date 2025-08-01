import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoTestimonials } from './video-testimonials';

describe('VideoTestimonials', () => {
  let component: VideoTestimonials;
  let fixture: ComponentFixture<VideoTestimonials>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoTestimonials]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VideoTestimonials);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
