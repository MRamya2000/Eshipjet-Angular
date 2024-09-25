import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingguideComponent } from './routingguide.component';

describe('RoutingguideComponent', () => {
  let component: RoutingguideComponent;
  let fixture: ComponentFixture<RoutingguideComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RoutingguideComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoutingguideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
