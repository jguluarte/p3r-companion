export class LongPress {
    static #holdTime = 500;

    #timer;
    #isLong = false;
    #onlongpress;

    constructor(onlongpress) {
        this.#onlongpress = onlongpress;
    }

    listen = (element) => {
        const listeners = new AbortController();
        const { signal } = listeners;

        element.addEventListener("pointerdown", this.#start, { signal });
        element.addEventListener("pointerup", this.#stop, { signal });
        element.addEventListener("pointerleave", this.#stop, { signal });
        element.addEventListener("pointercancel", this.#stop, { signal });

        element.addEventListener("keydown", this.#reset, { signal });
        element.addEventListener("contextmenu", this.#openMenu, { signal });

        element.addEventListener("touchend", this.#swallow, { signal });
        element.addEventListener("click", this.#swallow, {
            signal,
            capture: true,
        });

        return () => {
            this.#stop();
            listeners.abort();
        };
    };

    #start = () => {
        this.#reset();
        this.#timer = setTimeout(this.#finish, LongPress.#holdTime);
    };

    #stop = () => clearTimeout(this.#timer);

    #reset = () => {
        this.#stop();
        this.#isLong = false;
    };

    #finish = () => {
        this.#stop();
        this.#isLong = true;
        this.#onlongpress();
    };

    #openMenu = (event) => {
        event.preventDefault();
        this.#finish();
    };

    // The click a browser sends when a long press lets go
    #swallow = (event) => {
        if (!this.#isLong) return;

        event.preventDefault();
        event.stopPropagation();
    };
}
