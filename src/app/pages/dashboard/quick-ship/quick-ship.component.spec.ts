import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickShipComponent } from './quick-ship.component';

describe('QuickShipComponent', () => {
  let component: QuickShipComponent;
  let fixture: ComponentFixture<QuickShipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickShipComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QuickShipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
