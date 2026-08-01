import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const CEDULA_DIGIT_LIMIT = 11;
const CEDULA_FORMAT = /^\d{3}-\d{7}-\d$/;

export function getDominicanCedulaDigits(value: unknown): string {
  return String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, CEDULA_DIGIT_LIMIT);
}

export function formatDominicanCedula(value: unknown): string {
  const digits = getDominicanCedulaDigits(value);
  const firstPart = digits.slice(0, 3);
  const secondPart = digits.slice(3, 10);
  const thirdPart = digits.slice(10, 11);

  return [firstPart, secondPart, thirdPart]
    .filter(Boolean)
    .join('-');
}

export function stripDominicanCedula(value: unknown): string {
  return getDominicanCedulaDigits(value);
}

export function isValidDominicanCedula(value: unknown): boolean {
  const normalizedValue = String(value ?? '');
  return (
    getDominicanCedulaDigits(normalizedValue).length === CEDULA_DIGIT_LIMIT &&
    CEDULA_FORMAT.test(normalizedValue)
  );
}

export const dominicanCedulaValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  return isValidDominicanCedula(control.value)
    ? null
    : { dominicanCedula: true };
};
