export type SortDirection = 'asc' | 'desc';
export type StatusFilter = 'all' | 'active' | 'inactive';

export function normalizeTableText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim();
}

export function compareTableValues(
  first: unknown,
  second: unknown,
  direction: SortDirection,
): number {
  const comparison = String(first ?? '').localeCompare(String(second ?? ''), 'es', {
    sensitivity: 'base',
    numeric: true,
  });

  return direction === 'asc' ? comparison : -comparison;
}

export function matchesStatus(
  isInactive: boolean,
  filter: StatusFilter,
): boolean {
  return (
    filter === 'all' ||
    (filter === 'active' && !isInactive) ||
    (filter === 'inactive' && isInactive)
  );
}
