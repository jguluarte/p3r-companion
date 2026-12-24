export class GameState {
  static MAX_RANK = 10;
  #lines;
  #checked;
  constructor(lines, checked) {
    this.#lines = lines;
    this.#checked = checked;
  }
  rank(arcana) {
    const ranks = this.#lines
      .filter((line) => this.#checked.has(line.id))
      .map((line) => this.#rankSetBy(line, arcana));
    return Math.max(0, ...ranks);
  }
  isUnlocked(arcana) {
    return this.rank(arcana) > 0;
  }
  isMaxed(arcana) {
    return this.rank(arcana) === GameState.MAX_RANK;
  }
  nextRankUp(arcana) {
    const rank = this.rank(arcana);
    return this.#lines.find((line) => this.#rankSetBy(line, arcana) > rank);
  }
  #rankSetBy(line, arcana) {
    return line.kind.arcana === arcana ? line.kind.rank || 0 : 0;
  }
}
