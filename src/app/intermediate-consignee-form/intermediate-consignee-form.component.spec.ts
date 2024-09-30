import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntermediateConsigneeFormComponent } from './intermediate-consignee-form.component';

describe('IntermediateConsigneeFormComponent', () => {
  let component: IntermediateConsigneeFormComponent;
  let fixture: ComponentFixture<IntermediateConsigneeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IntermediateConsigneeFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IntermediateConsigneeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
