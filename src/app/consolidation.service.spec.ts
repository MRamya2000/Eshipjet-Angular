import { TestBed } from '@angular/core/testing';

import { ConsolidationService } from './consolidation.service';

describe('ConsolidationService', () => {
  let service: ConsolidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConsolidationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
