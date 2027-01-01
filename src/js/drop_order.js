export class DropOrder {
    #parts;

    constructor(...parts) {
        this.#parts = parts;
    }

    fit = (list) => {
        const refit = () => this.#dropUntilFits(list);
        const widthObserver = new ResizeObserver(refit);
        const contentObserver = new MutationObserver(refit);

        refit();
        widthObserver.observe(list);
        contentObserver.observe(list, {
            subtree: true,
            childList: true,
            characterData: true,
        });

        return () => {
            widthObserver.disconnect();
            contentObserver.disconnect();
        };
    };

    #dropUntilFits(list) {
        const dropped = [];
        const entries = [...list.children];
        const isTooWide = (entry) => entry.offsetWidth > list.clientWidth;

        list.dataset.dropped = "";

        for (const part of this.#parts) {
            if (!entries.some(isTooWide)) return;

            dropped.push(part);
            list.dataset.dropped = dropped.join(" ");
        }
    }
}
