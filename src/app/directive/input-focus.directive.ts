import { Directive, HostListener } from '@angular/core';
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
      const inputElement = event.target as HTMLInputElement;

      // Handle autofill edge case by using a small timeout
      setTimeout(() => {
        // Only select text if the input is in focus
        if (inputElement === document.activeElement) {
          inputElement.select(); // Select all text inside the input
        }
      }, 200);  // Delay to handle autofill cases
    }
  }

   // Listen for the 'mousedown' event to handle focus retention
   @HostListener('mousedown', ['$event'])
   onMouseDown(event: MouseEvent): void {
     // Keep focus when the user starts selecting text
     const inputElement = event.target as HTMLInputElement;
     if (inputElement && !inputElement.contains(event.target as Node)) {
       inputElement.focus();  // Re-focus the input if necessary
     }
   }
 
   // Listen for 'dragstart' to prevent loss of focus while dragging
   @HostListener('dragstart', ['$event'])
   onDragStart(event: DragEvent): void {
     const inputElement = event.target as HTMLInputElement;
     if (inputElement) {
       inputElement.focus();  // Ensure the input stays focused when dragging
     }
   }
}