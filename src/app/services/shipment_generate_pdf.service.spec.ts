import { TestBed } from '@angular/core/testing';

import { ShipmentGeneratePDFService } from './shipment_generate_PDF.service';

describe('ShipmentGeneratePDFService', () => {
  let service: ShipmentGeneratePDFService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShipmentGeneratePDFService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
