import { TestBed } from '@angular/core/testing';

import { ShipRequestService } from './ship-request.service';

describe('ShipRequestService', () => {
  let service: ShipRequestService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShipRequestService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
