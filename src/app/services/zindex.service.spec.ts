import { TestBed } from '@angular/core/testing';

import { ZindexService } from './zindex.service';

describe('ZindexService', () => {
  let service: ZindexService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ZindexService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
