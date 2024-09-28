import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingGuideComponent } from './routing-guide.component';

describe('RoutingGuideComponent', () => {
  let component: RoutingGuideComponent;
  let fixture: ComponentFixture<RoutingGuideComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutingGuideComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RoutingGuideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
