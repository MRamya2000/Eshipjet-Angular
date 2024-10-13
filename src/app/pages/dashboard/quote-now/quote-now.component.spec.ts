import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuoteNowComponent } from './quote-now.component';

describe('QuoteNowComponent', () => {
  let component: QuoteNowComponent;
  let fixture: ComponentFixture<QuoteNowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuoteNowComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QuoteNowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
