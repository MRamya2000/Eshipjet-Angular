import { Directive, HostListener } from '@angular/core';
import { ElementRef } from '@angular/core';

@Directive({
  selector: '[emailInput]' // Use this selector in your components
})
export class EmailInputDirective {
  private allowedKeys: string[] = [
    'Backspace', 'Tab', 'Enter', 'Escape', 
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    '@', '.', '_', '-', '0', '1', '2', '3', '4', 
    '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 
    'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 
    'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 
    'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 
    'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 
    'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 
    'x', 'y', 'z'
  ];

  constructor(private el: ElementRef) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (!this.allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }
}
