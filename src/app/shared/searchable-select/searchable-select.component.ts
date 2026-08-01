import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';
import { normalizeTableText } from '../../core/utils/table-filter.util';

export interface SearchableSelectOption {
  id: number;
  label: string;
  description?: string;
  disabled?: boolean;
}

let searchableSelectId = 0;

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './searchable-select.component.html',
  styleUrl: './searchable-select.component.scss',
})
export class SearchableSelectComponent {
  @Input({ required: true }) options: SearchableSelectOption[] = [];
  @Input() value: number | null = null;
  @Input() placeholder = 'Seleccione una opción';
  @Input() searchPlaceholder = 'Escriba para buscar';
  @Input() emptyText = 'No se encontraron resultados';
  @Input() maxVisible = 40;
  @Output() valueChange = new EventEmitter<number | null>();

  readonly listboxId = `searchable-select-${searchableSelectId++}`;
  query = '';
  isOpen = false;
  activeIndex = -1;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  get selectedOption(): SearchableSelectOption | undefined {
    return this.options.find((option) => option.id === this.value);
  }

  get filteredOptions(): SearchableSelectOption[] {
    const query = normalizeTableText(this.query);
    const matches = query
      ? this.options.filter((option) =>
          normalizeTableText(`${option.label} ${option.description ?? ''}`).includes(query),
        )
      : this.options;

    return matches.slice(0, this.maxVisible);
  }

  get hasMoreResults(): boolean {
    const query = normalizeTableText(this.query);
    const matchCount = query
      ? this.options.filter((option) =>
          normalizeTableText(`${option.label} ${option.description ?? ''}`).includes(query),
        ).length
      : this.options.length;

    return matchCount > this.maxVisible;
  }

  open(): void {
    this.isOpen = true;
    this.activeIndex = this.firstEnabledIndex();
  }

  onInput(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.isOpen = true;
    this.activeIndex = this.firstEnabledIndex();
  }

  selectOption(option: SearchableSelectOption): void {
    if (option.disabled) return;
    this.value = option.id;
    this.valueChange.emit(option.id);
    this.query = '';
    this.isOpen = false;
    this.activeIndex = -1;
  }

  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.value = null;
    this.valueChange.emit(null);
    this.query = '';
    this.open();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.isOpen = false;
      this.query = '';
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen) this.open();
      this.moveActiveOption(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (event.key === 'Enter' && this.isOpen && this.activeIndex >= 0) {
      event.preventDefault();
      const option = this.filteredOptions[this.activeIndex];
      if (option) this.selectOption(option);
    }
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
      this.query = '';
      this.activeIndex = -1;
    }
  }

  private firstEnabledIndex(): number {
    return this.filteredOptions.findIndex((option) => !option.disabled);
  }

  private moveActiveOption(direction: 1 | -1): void {
    const options = this.filteredOptions;
    if (!options.length) {
      this.activeIndex = -1;
      return;
    }

    let nextIndex = this.activeIndex;
    for (let attempts = 0; attempts < options.length; attempts++) {
      nextIndex = (nextIndex + direction + options.length) % options.length;
      if (!options[nextIndex].disabled) {
        this.activeIndex = nextIndex;
        return;
      }
    }
  }
}
