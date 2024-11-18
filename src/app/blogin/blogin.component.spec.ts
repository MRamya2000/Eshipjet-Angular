import { ComponentFixture, TestBed } from '@angular/core/testing';

import { bLoginComponent } from './blogin.component';

describe('bLoginComponent', () => {
  let component: bLoginComponent;
  let fixture: ComponentFixture<bLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ bLoginComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(bLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
