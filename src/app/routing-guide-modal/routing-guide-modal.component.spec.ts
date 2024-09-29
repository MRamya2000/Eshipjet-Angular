import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingGuideModalComponent } from './routing-guide-modal.component';

describe('RoutingGuideModalComponent', () => {
  let component: RoutingGuideModalComponent;
  let fixture: ComponentFixture<RoutingGuideModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutingGuideModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RoutingGuideModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
