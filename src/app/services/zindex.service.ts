// z-index.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ZIndexService {
  private zIndexSubject = new BehaviorSubject<number>(999);
  private positionSubject = new BehaviorSubject<string>('fixed');

  zindexVisible$ = this.zIndexSubject.asObservable();
  positionVisible$ = this.positionSubject.asObservable();

  constructor() {}

  setZIndex(isVisible: boolean) {
    const newZIndex = isVisible ? 0 : 999;
    const newPosition = isVisible ? 'inherit' : 'fixed'; // Set position based on visibility
    this.zIndexSubject.next(newZIndex);
    this.positionSubject.next(newPosition);
    
    console.log('Z-Index updated to:', newZIndex); // Log the updated z-index value
    console.log('Position updated to:', newPosition); // Log the updated position value
  }
}
