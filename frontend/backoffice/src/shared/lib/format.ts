export function money(value: string | number | null | undefined): string {
  const numeric = Number(value ?? 0);

  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function numberValue(value: string | number | null | undefined): number {
  const numeric = Number(value ?? 0);

  return Number.isFinite(numeric) ? numeric : 0;
}

export function dateTime(value: string | null | undefined): string {
  if (!value) {
    return '-';
  }

  return new Intl.DateTimeFormat('es-DO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function percent(value: string | number | null | undefined): string {
  const numeric = Number(value ?? 0);

  return `${Number.isFinite(numeric) ? numeric.toFixed(2) : '0.00'}%`;
}
