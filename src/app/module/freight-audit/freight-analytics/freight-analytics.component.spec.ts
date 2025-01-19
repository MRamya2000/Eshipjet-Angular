import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FreightAnalyticsComponent } from './freight-analytics.component';

describe('FreightAnalyticsComponent', () => {
  let component: FreightAnalyticsComponent;
  let fixture: ComponentFixture<FreightAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FreightAnalyticsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FreightAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
