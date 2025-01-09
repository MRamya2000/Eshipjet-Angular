import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShippingManifestComponent } from './shipping-manifest.component';

describe('ShipRequestlistComponent', () => {
  let component: ShippingManifestComponent;
  let fixture: ComponentFixture<ShippingManifestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShippingManifestComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ShippingManifestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
