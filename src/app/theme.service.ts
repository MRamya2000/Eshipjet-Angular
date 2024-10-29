import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable  } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSubject: BehaviorSubject<string>;
  public theme$: Observable<string>;
  public currentTheme$: Observable<string>;

  constructor() {
    // Initialize the theme based on sessionStorage or default to 'dark'
    const savedTheme = window.sessionStorage.getItem('copilot-theme') || 'dark';
    this.themeSubject = new BehaviorSubject<string>(savedTheme);

    // Reinitialize the theme observables after themeSubject is defined
    this.theme$ = this.themeSubject.asObservable();
    this.currentTheme$ = this.themeSubject.asObservable();
    this.setTheme(savedTheme); // Apply the initial theme
  }

  // Method to change the theme
  setTheme(theme: string) {
    this.themeSubject.next(theme);  // Update the BehaviorSubject to notify subscribers
  }

  // Method to get the current theme value
  getTheme() {
    return this.themeSubject.value;
  }
}
