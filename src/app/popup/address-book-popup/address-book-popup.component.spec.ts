import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddressBookPopupComponent } from './address-book-popup.component';

describe('AddressBookPopupComponent', () => {
  let component: AddressBookPopupComponent;
  let fixture: ComponentFixture<AddressBookPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddressBookPopupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddressBookPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
