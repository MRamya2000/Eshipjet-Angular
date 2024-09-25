import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipRequestComponent } from './ship-request.component';

describe('ShipRequestComponent', () => {
  let component: ShipRequestComponent;
  let fixture: ComponentFixture<ShipRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShipRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
