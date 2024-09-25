import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingBillingDetailComponent } from './routing-billing-detail.component';

describe('RoutingBillingDetailComponent', () => {
  let component: RoutingBillingDetailComponent;
  let fixture: ComponentFixture<RoutingBillingDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutingBillingDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RoutingBillingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
