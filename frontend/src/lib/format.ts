export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  const digits = index === 0 ? 0 : value >= 100 ? 0 : decimals;
  return `${value.toFixed(digits)} ${units[index]}`;
}

export function extensionOf(filename: string): string {
  const match = /\.([a-zA-Z0-9]+)$/.exec(filename || '');
  return match ? match[1].toLowerCase() : '';
}

export function fileStem(filename: string): string {
  return (filename || 'document').replace(/\.[^.]+$/, '') || 'document';
}

export function truncateMiddle(value: string, max = 42): string {
  if (value.length <= max) return value;
  const ext = extensionOf(value);
  const tail = ext ? `.${ext}` : '';
  return `${value.slice(0, Math.max(6, max - tail.length - 6))}…${value.slice(-(tail.length + 4))}`;
}

export function percentSaved(original: number, result: number): number {
  if (!original || original <= 0) return 0;
  return Math.round((1 - result / original) * 100);
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
