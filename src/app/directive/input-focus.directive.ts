import { Directive, HostListener, Inject, InjectionToken } from '@angular/core';
import { environment } from 'src/environments/environment.dev';


@Directive({
  selector: '[inputFocus]'
})
export class InputFocusDirective {

  constructor() { }

  // HostListener listens for the 'focus' event on the element
  @HostListener('focus', ['$event'])
  onFocus(event: FocusEvent): void {
    if (environment.selectOnFocusEnabled) {  // Check the environment variable
      // const inputElement = event.target as HTMLInputElement;
      // setTimeout(() => {
      //   inputElement.select(); // Select all text inside the input
      // }, 0);
    }
  }
}
