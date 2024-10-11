import { Directive, HostListener } from '@angular/core';
import { ElementRef } from '@angular/core';

@Directive({
  selector: '[phoneInput]'
})
export class PhoneInputDirective {
  private allowedKeys: string[] = [
    'Backspace', 'Tab', 'Enter', 'Escape', 
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',' ',
    '(', ')', '+', '-', '0', '1', '2', '3', '4',
    '5', '6', '7', '8', '9'
  ];

  constructor(private el: ElementRef) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (!this.allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }
}
