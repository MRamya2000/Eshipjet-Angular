import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingBillingDetailsComponent } from './routing-billing-details.component';

describe('RoutingBillingDetailsComponent', () => {
  let component: RoutingBillingDetailsComponent;
  let fixture: ComponentFixture<RoutingBillingDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RoutingBillingDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoutingBillingDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
