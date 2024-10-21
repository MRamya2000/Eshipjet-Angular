import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarrierAccountConfigComponent } from './carrier-account-config.component';

describe('CarrierAccountConfigComponent', () => {
  let component: CarrierAccountConfigComponent;
  let fixture: ComponentFixture<CarrierAccountConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrierAccountConfigComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CarrierAccountConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
