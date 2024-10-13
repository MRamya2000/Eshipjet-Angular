import { TestBed } from '@angular/core/testing';

import { LoqateService } from './loqate.service';

describe('LoqateService', () => {
  let service: LoqateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoqateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
