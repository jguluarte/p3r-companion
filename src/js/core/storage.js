import * as schema from "./schema.js";

export class Device {
    static #key = "p3r-companion";

    static read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return schema.Save.parse(saved ?? {});
    }

    static write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
    }
}
