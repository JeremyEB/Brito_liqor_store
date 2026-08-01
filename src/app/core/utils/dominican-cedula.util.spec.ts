import { FormControl } from '@angular/forms';
import {
  dominicanCedulaValidator,
  formatDominicanCedula,
  getDominicanCedulaDigits,
  isValidDominicanCedula,
  stripDominicanCedula,
} from './dominican-cedula.util';

describe('Dominican cedula utilities', () => {
  it('formats eleven digits using the Dominican pattern', () => {
    expect(formatDominicanCedula('40212345678')).toBe('402-1234567-8');
  });

  it('removes letters, spaces and symbols while limiting the value to eleven digits', () => {
    const pastedValue = ' 402abc-123 4567-8!!!999 ';

    expect(getDominicanCedulaDigits(pastedValue)).toBe('40212345678');
    expect(formatDominicanCedula(pastedValue)).toBe('402-1234567-8');
  });

  it('validates the exact formatted value', () => {
    expect(isValidDominicanCedula('402-1234567-8')).toBeTrue();
    expect(isValidDominicanCedula('40212345678')).toBeFalse();
    expect(dominicanCedulaValidator(new FormControl('402-1234567-8'))).toBeNull();
    expect(dominicanCedulaValidator(new FormControl('40212345678'))).toEqual({
      dominicanCedula: true,
    });
    expect(dominicanCedulaValidator(new FormControl('402-1234567'))).toEqual({
      dominicanCedula: true,
    });
  });

  it('strips the mask before transport', () => {
    expect(stripDominicanCedula('402-1234567-8')).toBe('40212345678');
  });
});
