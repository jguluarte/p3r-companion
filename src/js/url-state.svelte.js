export class Address {
  hash = $state(Address.#read());

  constructor() {
    window.addEventListener("hashchange", () => {
      this.hash = Address.#read();
    });
  }

  replace(hash) {
    history.replaceState(null, "", `#${hash}`);
    this.hash = hash;
  }

  static #read() {
    return decodeURIComponent(location.hash.slice(1));
  }
}
