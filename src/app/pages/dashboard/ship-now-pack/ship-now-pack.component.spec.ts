import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipNowPackComponent } from './ship-now-pack.component';

describe('ShipNowPackComponent', () => {
  let component: ShipNowPackComponent;
  let fixture: ComponentFixture<ShipNowPackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipNowPackComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShipNowPackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
