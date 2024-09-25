import { TestBed } from '@angular/core/testing';

import { SupplierShipServiceService } from './supplier-ship-service.service';

describe('SupplierShipServiceService', () => {
  let service: SupplierShipServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SupplierShipServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
