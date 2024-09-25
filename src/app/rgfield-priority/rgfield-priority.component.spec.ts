import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RGFieldPriorityComponent } from './rgfield-priority.component';

describe('RGFieldPriorityComponent', () => {
  let component: RGFieldPriorityComponent;
  let fixture: ComponentFixture<RGFieldPriorityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RGFieldPriorityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RGFieldPriorityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
