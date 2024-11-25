import { Injectable, OnInit,  } from '@angular/core';
import { BehaviorSubject, Observable  } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ThemeService implements OnInit {
  private themeSubject: BehaviorSubject<string>;
  public theme$: Observable<string>;
  public currentTheme$: Observable<string>;

  constructor(private http: HttpClient,private router : Router) {
    // Initialize the theme based on sessionStorage or default to 'dark'
    const savedTheme = window.sessionStorage.getItem('copilot-theme') || 'dark';
    this.themeSubject = new BehaviorSubject<string>(savedTheme);

    // Reinitialize the theme observables after themeSubject is defined
    this.theme$ = this.themeSubject.asObservable();
    this.currentTheme$ = this.themeSubject.asObservable();
    this.setTheme(savedTheme); // Apply the initial theme
  }

  ngOnInit(): void {
    console.log('Full Current URL:', this.router.url);
  }
  private themeUrl = `${environment.serviceapiUrl}/profile/updatecopilottheme`; 
  postCopilotTheme(
    userId: string,
    module: string,
    theme: string
  ): Observable<any> {
    const body = {
      user_id: userId,
      themes:{
        [module]: theme,
      }
      
    };
    const response = this.http.post(this.themeUrl, body, { responseType: 'text' });
    return response;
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
