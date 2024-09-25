import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PackShipV2Component } from './pack-ship-v2.component';

describe('PackShipV2Component', () => {
  let component: PackShipV2Component;
  let fixture: ComponentFixture<PackShipV2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PackShipV2Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PackShipV2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
