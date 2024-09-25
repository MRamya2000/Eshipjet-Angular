import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailprocessComponent } from './emailprocess.component';

describe('EmailprocessComponent', () => {
  let component: EmailprocessComponent;
  let fixture: ComponentFixture<EmailprocessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmailprocessComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmailprocessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
