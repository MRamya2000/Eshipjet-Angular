import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceAuditComponent } from './invoice-audit.component';

describe('InvoiceAuditComponent', () => {
  let component: InvoiceAuditComponent;
  let fixture: ComponentFixture<InvoiceAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvoiceAuditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoiceAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
