import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  private profileSubject = new BehaviorSubject<any>(null);
  profile$ = this.profileSubject.asObservable();

  setProfileTheme(profile: any) {
    this.profileSubject.next(profile);
  }

  getProfileTheme() {
    return this.profileSubject.value;
  }
}