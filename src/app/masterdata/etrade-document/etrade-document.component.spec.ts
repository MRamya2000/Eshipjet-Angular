import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EtradeDocumentComponent } from './etrade-document.component';

describe('EtradeDocumentComponent', () => {
  let component: EtradeDocumentComponent;
  let fixture: ComponentFixture<EtradeDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EtradeDocumentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EtradeDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
