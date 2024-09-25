import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PackshipComponent } from './packship.component';

describe('PackshipComponent', () => {
  let component: PackshipComponent;
  let fixture: ComponentFixture<PackshipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PackshipComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PackshipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
