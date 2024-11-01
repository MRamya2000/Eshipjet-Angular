import { Directive, HostListener } from '@angular/core';
import { ElementRef } from '@angular/core';

@Directive({
  selector: '[phoneInput]'
})
export class PhoneInputDirective {
  private allowedKeys: string[] = [
    'Backspace', 'Tab', 'Enter', 'Escape', 
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 
    '(', ')', '+', '-', '0', '1', '2', '3', '4',
    '5', '6', '7', '8', '9', 'Control', 'Meta',
  ];

  constructor(private el: ElementRef) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Allow specific keys
    if (this.allowedKeys.includes(event.key)|| 
    (event.ctrlKey && event.key.toLowerCase() === 'c') || (event.ctrlKey && event.key.toLowerCase() === 'v') || (event.ctrlKey && event.key.toLowerCase() === 'x')) {
      return; // Allow the key
    }

    // Prevent 'c', 'x', 'v' and any key that is not numeric
    if (['c', 'x', 'v'].includes(event.key.toLowerCase()) || !this.isNumeric(event.key)) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    const pastedData = event.clipboardData?.getData('text');
    // Prevent pasting if the data contains any characters other than valid phone number characters
    if (pastedData && !this.isValidPhoneNumber(pastedData)) {
      event.preventDefault();
    }
  }

  private isNumeric(key: string): boolean {
    return /^[0-9 ]$/.test(key);
  }

  private isValidPhoneNumber(value: string): boolean {
    // Allow only digits, parentheses, '+', and '-' for phone numbers
    const regex = /^[0-9 ()+-]*$/;
    return regex.test(value);
  }
 
}
