import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private translations: any = {};
  private activeLanguageSubject = new BehaviorSubject<string>('en');  // Default language
  activeLanguage$ = this.activeLanguageSubject.asObservable();
  private configUrl = 'assets/i8n'; // Path to your translation files

  constructor(private http: HttpClient) {
    // Load default language translations (e.g., 'en.json')
    this.loadTranslations('en').subscribe();

    this.translations = {
      'View': 'Ansicht',   // Example translation for German
      'Edit': 'Bearbeiten',
      'Copy': 'Kopieren',
      'Delete': 'Löschen',
      'Ship Request': 'Versandanfrage',
      'Carrier Label' : 'Frachtführer Etikett',
      'Void' : 'Stornieren',
      'Return Label' : 'Rücksendungsetikett',
      "Customise your shortcuts": "Passen Sie Ihre Verknüpfungen an",
      "Save and New": "Speichern und Neu",
      "Save and Close": "Speichern und Schließen"
    };
  }

  // Method to load translations from a JSON file
  loadTranslations(language: string): Observable<any> {
    return this.http.get<any>(`${this.configUrl}/${language}.json`).pipe(
      map((translations) => {
        console.log('Translations loaded:', translations);  // Log the loaded translation data
        this.translations = translations;  // Update translations in service
        return translations;
      })
    );
  }
  
  
  // Set the active language and load the corresponding translations
  setActiveLanguage(language: string): void {
  //  console.log('Setting active language to', language);  // Log when language is changed
    this.activeLanguageSubject.next(language);
    this.loadTranslations(language).subscribe();  // Reload translations when language changes
  }

  // Getter to access the translations
  getTranslations(): any {
    return this.translations;
  }

  // Translate a given key based on the current language
  translate(key: string): string {
   // console.log('Translating key:', key, 'Found translation:', this.translations[key]);  // Log translation lookup
    return this.translations[key] || key;  // Return the key if no translation is found
  }
}
