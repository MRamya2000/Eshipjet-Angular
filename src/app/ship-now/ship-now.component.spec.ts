import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipNowComponent } from './ship-now.component';

describe('ShipNowComponent', () => {
  let component: ShipNowComponent;
  let fixture: ComponentFixture<ShipNowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipNowComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShipNowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
