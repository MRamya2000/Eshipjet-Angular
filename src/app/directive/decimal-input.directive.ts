import { Directive, HostListener, ElementRef, Renderer2, OnInit } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[decimalInput]', // Apply this directive to any input field
})
export class DecimalInputDirective {

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private ngControl: NgControl
  ) {}

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const inputElement = this.el.nativeElement as HTMLInputElement;
    let inputValue = inputElement.value;

    // Remove any invalid characters (non-numeric or extra dots)
    // inputValue = inputValue.replace(/[^0-9.]/g, '');

    const pattern = /^[0-9]+(\.[0-9]{0,5})?$/;
    if (pattern.test(inputValue)) {
      // Update the input element's value
      this.renderer.setProperty(inputElement, 'value', inputValue);

      // Also update the form control value
      if (this.ngControl.control) {
        this.ngControl.control.setValue(inputValue);
      }
    } else {
      // If invalid, keep the original value
      inputValue = inputElement.value;
    }

    // Allow only one decimal point
    // const decimalIndex = inputValue.indexOf('.');
    // if (decimalIndex > 0) {
    //   const decimalPart = inputValue.slice(decimalIndex + 1);
    //   if (decimalPart.length > 5) {
    //     // Truncate the value to 5 decimal places
    //     inputValue = inputValue.slice(0, decimalIndex + 6);  // Keep only up to 5 decimal places
    //   }
    // }

    // Ensure the value is within the allowed pattern
   
  }
}
