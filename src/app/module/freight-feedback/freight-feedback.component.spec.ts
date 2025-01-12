import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FreightFeedbackComponent } from './freight-feedback.component';

describe('FreightFeedbackComponent', () => {
  let component: FreightFeedbackComponent;
  let fixture: ComponentFixture<FreightFeedbackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FreightFeedbackComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FreightFeedbackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
