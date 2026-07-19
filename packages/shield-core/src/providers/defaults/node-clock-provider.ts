import type { IClockProvider } from '../interfaces/clock-provider.interface';

export class NodeClockProvider implements IClockProvider {
  constructor(private readonly tolerance: number = 30) {}

  now(): Date {
    return new Date();
  }

  skewToleranceSeconds(): number {
    return this.tolerance;
  }
}
