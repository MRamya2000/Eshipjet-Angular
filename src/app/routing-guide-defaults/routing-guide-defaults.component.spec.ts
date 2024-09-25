import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingGuideDefaultsComponent } from './routing-guide-defaults.component';

describe('RoutingGuideDefaultsComponent', () => {
  let component: RoutingGuideDefaultsComponent;
  let fixture: ComponentFixture<RoutingGuideDefaultsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RoutingGuideDefaultsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoutingGuideDefaultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
