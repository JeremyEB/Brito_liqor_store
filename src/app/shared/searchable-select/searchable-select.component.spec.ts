import { ElementRef } from '@angular/core';
import { SearchableSelectComponent } from './searchable-select.component';

describe('SearchableSelectComponent', () => {
  let component: SearchableSelectComponent;

  beforeEach(() => {
    component = new SearchableSelectComponent(
      new ElementRef(document.createElement('div')),
    );
    component.options = [
      { id: 1, label: 'José Pérez' },
      { id: 2, label: 'Ana Rodríguez' },
      { id: 3, label: 'Ron Reserva', description: 'RD$ 800 · Stock: 0', disabled: true },
    ];
  });

  it('filters without distinguishing accents or uppercase', () => {
    component.query = 'JOSE';

    expect(component.filteredOptions.map((option) => option.id)).toEqual([1]);
  });

  it('also searches the secondary description', () => {
    component.query = 'stock: 0';

    expect(component.filteredOptions.map((option) => option.id)).toEqual([3]);
  });

  it('emits the selected id and refuses disabled options', () => {
    const emittedValues: Array<number | null> = [];
    component.valueChange.subscribe((value) => emittedValues.push(value));

    component.selectOption(component.options[2]);
    component.selectOption(component.options[1]);

    expect(emittedValues).toEqual([2]);
    expect(component.value).toBe(2);
  });
});
