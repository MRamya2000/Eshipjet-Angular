import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FreightAuditComponent } from './freight-audit.component';

describe('FreightAuditComponent', () => {
  let component: FreightAuditComponent;
  let fixture: ComponentFixture<FreightAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FreightAuditComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FreightAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
