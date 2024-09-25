import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipToFromComponent } from './ship-to-from.component';

describe('ShipToFromComponent', () => {
  let component: ShipToFromComponent;
  let fixture: ComponentFixture<ShipToFromComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShipToFromComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShipToFromComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
