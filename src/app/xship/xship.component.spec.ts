import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XShipComponent } from './xship.component';

describe('XShipComponent', () => {
  let component: XShipComponent;
  let fixture: ComponentFixture<XShipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ XShipComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(XShipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
