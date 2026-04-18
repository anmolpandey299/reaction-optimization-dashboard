// Small, explicit formatters. No i18n / locale gymnastics.

export function fmtPct(v: number, digits = 1): string {
  return `${v.toFixed(digits)}%`;
}

export function fmtTemp(c: number): string {
  return `${c.toFixed(0)} °C`;
}

export function fmtTime(h: number): string {
  return `${h.toFixed(0)} h`;
}

export function fmtLoading(molPct: number): string {
  // 0.5 mol%, 1.0 mol%, 3.0 mol%
  const digits = molPct < 1 ? 1 : molPct % 1 === 0 ? 0 : 1;
  return `${molPct.toFixed(digits)} mol%`;
}

export function fmtScore(v: number): string {
  return v.toFixed(0);
}
