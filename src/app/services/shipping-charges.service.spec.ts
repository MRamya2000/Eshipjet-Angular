import { TestBed } from '@angular/core/testing';

import { ShippingChargesService } from './shipping-charges.service';

describe('ShippingChargesService', () => {
  let service: ShippingChargesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShippingChargesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
