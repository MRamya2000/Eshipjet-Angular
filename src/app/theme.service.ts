import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSubject = new BehaviorSubject<string>('light'); // Default to light theme
  public theme$ = this.themeSubject.asObservable();

  // Observable to watch theme changes
  currentTheme$ = this.themeSubject.asObservable();

  // Method to change the theme
  setTheme(theme: string) {
    this.themeSubject.next(theme);  // Update the BehaviorSubject to notify subscribers
  }

  // Method to get the current theme value
  getTheme() {
    return this.themeSubject.value;
  }
}
