import { TestBed } from '@angular/core/testing';

import { ERPSHIPService } from './erpship.service';

describe('ERPSHIPService', () => {
  let service: ERPSHIPService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ERPSHIPService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
