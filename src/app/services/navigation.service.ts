import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  private history: string[] = [];

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.history.push(event.urlAfterRedirects);
      }
    });
  }

  // Get the last visited URL (excluding the current page)
  public getLastVisitedUrl(): string | null {
    if (this.history.length > 1) {
      return this.history[this.history.length - 2]; // Get the second last route
    }
    return null;
  }

  // Clear history when needed
  public clearHistory() {
    this.history = [];
  }
}
