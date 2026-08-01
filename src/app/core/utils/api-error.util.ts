import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'No se pudo completar la operación.';
  }

  if (error.status === 400 && error.error?.errors) {
    return Object.values(error.error.errors)
      .flatMap((messages) => (Array.isArray(messages) ? messages : [messages]))
      .join('\n');
  }

  return (
    error.error?.detail ??
    error.error?.title ??
    'No se pudo completar la operación.'
  );
}
