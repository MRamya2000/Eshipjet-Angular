import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarrierCatalogComponent } from './carriercatalog.component';

describe('CarrierCatalogComponent', () => {
  let component: CarrierCatalogComponent;
  let fixture: ComponentFixture<CarrierCatalogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrierCatalogComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CarrierCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
