import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AESDirectComponent } from './aesdirect.component';

describe('AESDirectComponent', () => {
  let component: AESDirectComponent;
  let fixture: ComponentFixture<AESDirectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AESDirectComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AESDirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
