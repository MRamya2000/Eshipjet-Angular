import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewroutingruleComponent } from './newroutingrule.component';

describe('NewroutingruleComponent', () => {
  let component: NewroutingruleComponent;
  let fixture: ComponentFixture<NewroutingruleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewroutingruleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewroutingruleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
