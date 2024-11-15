import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsolidationTableComponent } from './consolidation-table.component';

describe('ConsolidationTableComponent', () => {
  let component: ConsolidationTableComponent;
  let fixture: ComponentFixture<ConsolidationTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsolidationTableComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConsolidationTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
