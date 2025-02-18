import { Injectable, OnInit,  } from '@angular/core';
import { BehaviorSubject, Observable  } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

// @Injectable({
//   providedIn: 'root'
// })
// export class ThemeService implements OnInit {
//   private themeSubject: BehaviorSubject<string>;
//   public theme$: Observable<string>;
//   public currentTheme$: Observable<string>;

//   constructor(private http: HttpClient,private router : Router) {
//     // Initialize the theme based on sessionStorage or default to 'dark'
//     const savedTheme = window.sessionStorage.getItem('copilot-theme') || 'dark';
//     this.themeSubject = new BehaviorSubject<string>(savedTheme);

//     // Reinitialize the theme observables after themeSubject is defined
//     this.theme$ = this.themeSubject.asObservable();
//     this.currentTheme$ = this.themeSubject.asObservable();
//     this.setTheme(savedTheme); // Apply the initial theme
//   }

//   ngOnInit(): void {
//     console.log('Full Current URL:', this.router.url);
//   }
//   private themeUrl = `${environment.serviceapiUrl}/profile/updatecopilottheme`; 
//   postCopilotTheme(
//     userId: string,
//     module: string,
//     theme: string
//   ): Observable<any> {
//     const body = {
//       user_id: userId,
//       themes:{
//         [module]: theme,
//       }
      
//     };
//     const response = this.http.post(this.themeUrl, body, { responseType: 'text' });
//     return response;
//   }
//   // Method to change the theme
//   setTheme(theme: string) {
//     this.themeSubject.next(theme);  // Update the BehaviorSubject to notify subscribers
//   }

//   // Method to get the current theme value
//   getTheme() {
//     return this.themeSubject.value;
//   }
// }

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnInit{
  public theme$: Observable<string>;
  private themeSubject: BehaviorSubject<string>;
  public currentTheme$: Observable<string>;
  private sideMenuDarkThemeSubject = new BehaviorSubject<boolean>(false);
  sideMenuDarkTheme$ = this.sideMenuDarkThemeSubject.asObservable();

  constructor(private http: HttpClient,private router : Router) {
    // Use localStorage instead of sessionStorage for persistent theme storage
    const savedTheme = window.localStorage.getItem('theme'); // Default to dark theme
    this.themeSubject = new BehaviorSubject<string>(savedTheme);
    this.theme$ = this.themeSubject.asObservable();
    this.currentTheme$ = this.themeSubject.asObservable();

    // Apply the saved theme immediately on initialization
    this.setTheme(savedTheme);
  }

  setTheme(theme: string): void {
    this.themeSubject.next(theme); 
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
   
  }
}
  

  getTheme(): string {
    return this.themeSubject.value;
  }

  ngOnInit(): void {
    //console.log('Full Current URL:', this.router.url);
  }
  private themeUrl = `${environment.serviceapiUrl}/profile/updatecopilottheme`; 
  // postCopilotTheme(
  //   userId: string,
  //   module: string,
  //   theme: string
  // ): Observable<any> {
  //   const body = {
  //     user_id: userId,
  //     themes:{
  //       [module]: theme,
  //     }
      
  //   };
  //   const response = this.http.post(this.themeUrl, body, { responseType: 'text' });
  //   return response;
  // }  
  postCopilotTheme(userId: string, themes: { [key: string]: string }): Observable<any> {
    const body = {
      user_id: userId,
      themes, // Pass the full themes object
    };
    return this.http.post(this.themeUrl, body, { responseType: 'text' });
  }

  
  setsideMenuDarkTheme(value: boolean) {
    this.sideMenuDarkThemeSubject.next(value);    
  }
  
  
}
