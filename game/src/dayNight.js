export function createDayNight(config) {
  const cycle = config.dayNight.dayLengthSeconds;
  return {
    time: 20, // start in morning
    dayLength: cycle,
    dayCount: 1,
    phase: 'day',
    clock: '07:00',
    overlayAlpha: 0,
    overlayColor: 'rgba(20, 30, 60, 0.55)',
    update(dt) {
      this.time += dt;
      const t = ((this.time % this.dayLength) + this.dayLength) % this.dayLength;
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

      this.dayCount = Math.floor(this.time / this.dayLength) + 1;
      this.clock = formatClock(t, this.dayLength);
      this.overlayAlpha = computeOverlayAlpha(t, dayEnd, duskEnd, nightEnd, this.dayLength);
      this.overlayColor = this.phase === 'dusk'
        ? 'rgba(60, 30, 60, 0.45)'
        : this.phase === 'dawn'
          ? 'rgba(50, 35, 70, 0.35)'
          : 'rgba(12, 18, 45, 0.62)';
    },
    isNight() {
      return this.phase === 'night' || this.phase === 'dusk';
    },
    label() {
      return `Day ${this.dayCount} - ${this.clock} ${capitalize(this.phase)}`;
    },
  };
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatClock(t, dayLength) {
  // Map cycle to 24h: 0 = 06:00, day ends ~21:36 etc, for flavor
  const hours24 = (6 + (t / dayLength) * 24) % 24;
  const hh = Math.floor(hours24);
  const mm = Math.floor((hours24 - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function computeOverlayAlpha(t, dayEnd, duskEnd, nightEnd, cycle) {
  const duskStart = dayEnd;
  const nightStart = duskEnd;
  const dawnStart = nightEnd;
  const maxAlpha = 0.56;
  if (t < duskStart) return 0;
  if (t < nightStart) {
    return ((t - duskStart) / (nightStart - duskStart)) * maxAlpha;
  }
  if (t < dawnStart) return maxAlpha;
  return maxAlpha * (1 - (t - dawnStart) / (cycle - dawnStart));
}