import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipRequestlistComponent } from './ship-request.component';

describe('ShipRequestlistComponent', () => {
  let component: ShipRequestlistComponent;
  let fixture: ComponentFixture<ShipRequestlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShipRequestlistComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ShipRequestlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
