import { Logger } from '@nestjs/common';

const log = new Logger('Helpers');

export function clamp(
  value: number,
  low: number,
  high: number,
  field: string,
): number {
  const clamped = Math.max(low, Math.min(high, value));
  if (clamped !== value) {
    log.warn(
      `Clamped ${field} ${value} -> ${clamped}: model returned a value outside ${low}..${high}`,
    );
  }
  return clamped;
}
