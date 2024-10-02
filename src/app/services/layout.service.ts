import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LayoutService {
  private headerHeightSource = new BehaviorSubject<number>(0);
  private footerHeightSource = new BehaviorSubject<number>(0);

  headerHeight$ = this.headerHeightSource.asObservable();
  footerHeight$ = this.footerHeightSource.asObservable();

  setHeaderHeight(height: number): void {
    this.headerHeightSource.next(height);
  }
  
  setFooterHeight(height: number): void {
    this.footerHeightSource.next(height);
  }
}