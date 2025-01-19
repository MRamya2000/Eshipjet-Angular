import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FreightQuotePopupComponent } from './freight-quote-popup.component';

describe('FreightQuotePopupComponent', () => {
  let component: FreightQuotePopupComponent;
  let fixture: ComponentFixture<FreightQuotePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FreightQuotePopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FreightQuotePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
