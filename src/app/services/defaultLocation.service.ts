// z-index.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DefaultLocationService {
  private defaultLocationSubject = new BehaviorSubject<any>({});
  
  defaultLocation$ = this.defaultLocationSubject.asObservable();

  constructor() {}

  setDefaultLocation(data:any) {
    this.defaultLocationSubject.next(data);
   
  }
}

