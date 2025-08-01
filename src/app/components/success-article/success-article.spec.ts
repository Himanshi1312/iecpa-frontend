import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuccessArticle } from './success-article';

describe('SuccessArticle', () => {
  let component: SuccessArticle;
  let fixture: ComponentFixture<SuccessArticle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuccessArticle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuccessArticle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
