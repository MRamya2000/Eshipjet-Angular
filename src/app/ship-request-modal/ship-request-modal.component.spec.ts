import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipRequestModalComponent } from './ship-request-modal.component';

describe('ShipRequestModalComponent', () => {
  let component: ShipRequestModalComponent;
  let fixture: ComponentFixture<ShipRequestModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShipRequestModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ShipRequestModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
