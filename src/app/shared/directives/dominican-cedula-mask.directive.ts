import { Directive, ElementRef, HostListener, Optional, Self } from '@angular/core';
import { NgControl } from '@angular/forms';
import { formatDominicanCedula } from '../../core/utils/dominican-cedula.util';

@Directive({
  selector: 'input[appDominicanCedulaMask]',
  standalone: true,
})
export class DominicanCedulaMaskDirective {
  private readonly allowedKeys = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'Escape',
    'Enter',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
  ]);

  constructor(
    private readonly elementRef: ElementRef<HTMLInputElement>,
    @Optional() @Self() private readonly ngControl: NgControl,
  ) {}

  @HostListener('input')
  onInput(): void {
    const formattedValue = formatDominicanCedula(this.elementRef.nativeElement.value);
    this.elementRef.nativeElement.value = formattedValue;
    this.ngControl.control?.setValue(formattedValue, { emitEvent: false });
    this.ngControl.control?.markAsDirty();
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (
      this.allowedKeys.has(event.key) ||
      event.ctrlKey ||
      event.metaKey ||
      /^\d$/.test(event.key)
    ) {
      return;
    }

    event.preventDefault();
  }
}
