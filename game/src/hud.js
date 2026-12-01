export function createHud() {
  return {
    message: '',
    hpLabel: 'HP 100/100',
    hungerLabel: 'Hunger 100/100',
    dayLabel: 'Day 1 - Day 07:00',
    phase: 'day',
    gameOverTitle: '',
    gameOverSub: '',
    update(_dt, state) {
      const p = state.player;
      const dn = state.dayNight;
      this.hpLabel = `HP ${Math.ceil(p.hp)}/${p.maxHp}`;
      this.hungerLabel = `Hunger ${Math.ceil(p.hunger)}/${p.maxHunger}`;
      this.dayLabel = dn.label();
      this.phase = dn.phase;
      const hungerWarn = p.hunger <= state.config.player.lowHungerThreshold ? ' Hunger low!' : '';
      const starving = p.starving && !state.gameOver ? ' STARVING - HP dropping!' : '';
      this.message = state.message + hungerWarn + starving;
      if (state.gameOver) {
        this.gameOverTitle = 'YOU DIED';
        const day = state.gameOverDay || dn.dayCount;
        const reason = state.gameOverReason || 'lost to the vale';
        this.gameOverSub = `Day ${day} - ${reason}. Press R or click to restart.`;
      } else {
        this.gameOverTitle = '';
        this.gameOverSub = '';
      }
    },
  };
}