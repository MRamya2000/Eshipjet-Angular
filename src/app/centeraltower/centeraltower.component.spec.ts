import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CenteraltowerComponent } from './centeraltower.component';

describe('CenteraltowerComponent', () => {
  let component: CenteraltowerComponent;
  let fixture: ComponentFixture<CenteraltowerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CenteraltowerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CenteraltowerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
