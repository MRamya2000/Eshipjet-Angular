import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  private loaderTextSubject = new BehaviorSubject<string>('Please wait...');
  loaderText$ = this.loaderTextSubject.asObservable();
  
  show() {
    this.loadingSubject.next(true);
  }

  hide() {
    this.loadingSubject.next(false);
  }
  updateLoaderText(text: string) {
    this.loaderTextSubject.next(text);
  }
}
