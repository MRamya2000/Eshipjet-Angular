import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormOperationsComponent } from './form-operations.component';

describe('FormOperationsComponent', () => {
  let component: FormOperationsComponent;
  let fixture: ComponentFixture<FormOperationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormOperationsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormOperationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
