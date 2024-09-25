import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsolidationTemplateComponent } from './consolidation-template.component';

describe('ConsolidationTemplateComponent', () => {
  let component: ConsolidationTemplateComponent;
  let fixture: ComponentFixture<ConsolidationTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsolidationTemplateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsolidationTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
