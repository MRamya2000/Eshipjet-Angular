import { TestBed } from '@angular/core/testing';

import { AppMenuServiceService } from './app.menu.service.service';

describe('AppMenuServiceService', () => {
  let service: AppMenuServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AppMenuServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
