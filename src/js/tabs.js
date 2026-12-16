export class Tab {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  get isDisabled() {
    return false;
  }
}

export class DisabledTab extends Tab {
  get isDisabled() {
    return true;
  }
}

export class Tabs {
  constructor(all) {
    this.all = all;
    this.default = all[0];
  }

  at(address) {
    const shown = this.all.find((tab) => tab.id === address);

    if (!shown || shown.isDisabled) return this.default;
    return shown;
  }
}
