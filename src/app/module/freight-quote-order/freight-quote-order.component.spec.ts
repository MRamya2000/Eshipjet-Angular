import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FreightQuoteOrderComponent } from './freight-quote-order.component';

describe('FreightQuoteOrderComponent', () => {
  let component: FreightQuoteOrderComponent;
  let fixture: ComponentFixture<FreightQuoteOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FreightQuoteOrderComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FreightQuoteOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
