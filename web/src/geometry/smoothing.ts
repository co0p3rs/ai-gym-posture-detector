export class MovingAverage {
  private readonly windowSize: number;
  private readonly history = new Map<string, number[]>();

  constructor(windowSize = 5) {
    this.windowSize = windowSize;
  }

  push(key: string, value: number): number {
    const series = this.history.get(key) ?? [];
    series.push(value);
    if (series.length > this.windowSize) {
      series.shift();
    }
    this.history.set(key, series);
    return series.reduce((sum, item) => sum + item, 0) / series.length;
  }

  reset(): void {
    this.history.clear();
  }
}
