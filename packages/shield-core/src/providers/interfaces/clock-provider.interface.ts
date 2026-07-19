export interface IClockProvider {
  now(): Date;
  skewToleranceSeconds(): number;
}
