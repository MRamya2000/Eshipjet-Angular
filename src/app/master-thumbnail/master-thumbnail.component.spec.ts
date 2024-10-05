import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterThumbnailComponent } from './master-thumbnail.component';

describe('MasterThumbnailComponent', () => {
  let component: MasterThumbnailComponent;
  let fixture: ComponentFixture<MasterThumbnailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MasterThumbnailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MasterThumbnailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
