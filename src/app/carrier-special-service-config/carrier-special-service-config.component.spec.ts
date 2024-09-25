import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarrierSpecialServiceConfigComponent } from './carrier-special-service-config.component';

describe('CarrierSpecialServiceConfigComponent', () => {
  let component: CarrierSpecialServiceConfigComponent;
  let fixture: ComponentFixture<CarrierSpecialServiceConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CarrierSpecialServiceConfigComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarrierSpecialServiceConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
