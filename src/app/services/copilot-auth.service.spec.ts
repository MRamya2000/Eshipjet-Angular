import { TestBed } from '@angular/core/testing';

import { CopilotAuthService } from './copilot-auth.service';

describe('CopilotAuthService', () => {
  let service: CopilotAuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CopilotAuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
