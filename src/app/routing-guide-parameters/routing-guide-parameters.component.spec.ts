import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingGuideParametersComponent } from './routing-guide-parameters.component';

describe('RoutingGuideParametersComponent', () => {
  let component: RoutingGuideParametersComponent;
  let fixture: ComponentFixture<RoutingGuideParametersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RoutingGuideParametersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoutingGuideParametersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
