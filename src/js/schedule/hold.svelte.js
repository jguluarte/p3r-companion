export class Hold {
  #timer;
  #live;
  #aroundFold;
  #held = $state.raw();

  constructor(game, aroundFold = (fold) => fold()) {
    this.#live = game;
    this.#aroundFold = aroundFold;
  }

  get shown() {
    return this.#held ?? this.#live;
  }

  checkOff = (schedule) => {
    this.#start();
    this.#live.checkOff(schedule);
  };

  checkOffPersona = (checklist, persona) => {
    this.#start();
    this.#live.checkOffPersona(checklist, persona);
  };

  #start() {
    this.#held ??= this.#live.copy();

    clearTimeout(this.#timer);
    this.#timer = setTimeout(this.#fold, 2000);
  }

  #fold = () => this.#aroundFold(() => (this.#held = undefined));
}
