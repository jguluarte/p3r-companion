export class DropOrder {
    #parts;

    constructor(...parts) {
        this.#parts = parts;
    }

    // Both observers report before the browser paints
    fit = (list) => {
        const refit = () => this.#dropUntilFits(list);
        const width = new ResizeObserver(refit);
        const content = new MutationObserver(refit);

        refit();
        width.observe(list);
        content.observe(list, {
            subtree: true,
            childList: true,
            characterData: true,
        });

        return () => {
            width.disconnect();
            content.disconnect();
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
