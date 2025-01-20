import { Pipe, PipeTransform, OnDestroy } from '@angular/core';
import { LanguageService } from 'src/app/services/language.service';
import { Subscription } from 'rxjs';

@Pipe({
  name: 'translate',
  pure: false  // Set pure to false so that the pipe will be recalculated whenever the language changes
})
export class TranslatePipe implements PipeTransform, OnDestroy {
  private translations: any = {};
  private languageSubscription: Subscription;

  constructor(private languageService: LanguageService) {}

  ngOnInit(): void {
    // Subscribe to the activeLanguage$ observable to track language changes
    this.languageSubscription = this.languageService.activeLanguage$.subscribe(language => {
      this.translations = this.languageService.getTranslations();
   //   console.log('Translations updated:', this.translations);  // Log translations after update
    });
  }

  transform(value: string): string {
   // console.log('Transforming value:', value);  // Log the value being transformed
   // console.log('Available translations:', this.translations); // Log the available translations in the pipe
    this.translations = this.languageService.getTranslations();
    const translation = this.translations?.[value];
    return translation || value; // Return the key if no translation is found
  }

  ngOnDestroy(): void {
    // Clean up the subscription when the pipe is destroyed
    if (this.languageSubscription) {
      this.languageSubscription.unsubscribe();
    }
  }
}
