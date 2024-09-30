import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEeiComponent } from './add-eei.component';

describe('AddEeiComponent', () => {
  let component: AddEeiComponent;
  let fixture: ComponentFixture<AddEeiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEeiComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddEeiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
