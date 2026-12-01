export function createDayNight(config) {
  return {
    time: 0,
    dayLength: config.dayNight.dayLengthSeconds,
    dayCount: 1,
    phase: 'day',
    update(dt) {
      this.time += dt;
      const cycle = this.dayLength;
      const t = this.time % cycle;
      const dayPortion = 0.65;
      const duskPortion = 0.1;
      const nightPortion = 0.2;
      const dayEnd = cycle * dayPortion;
      const duskEnd = cycle * (dayPortion + duskPortion);
      const nightEnd = cycle * (dayPortion + duskPortion + nightPortion);
      if (t < dayEnd) this.phase = 'day';
      else if (t < duskEnd) this.phase = 'dusk';
      else if (t < nightEnd) this.phase = 'night';
      else this.phase = 'dawn';
      this.dayCount = Math.floor(this.time / cycle) + 1;
    },
    isNight() {
      return this.phase === 'night' || this.phase === 'dusk';
    },
    label() {
      return `Day ${this.dayCount} - ${this.phase}`;
    },
  };
}
