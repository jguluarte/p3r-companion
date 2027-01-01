export class OptionalColumns {
    #columns;

    constructor(...columns) {
        this.#columns = columns;
    }

    dropToFit = (list) => {
        const refit = () => this.#fit(list);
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

    #fit(list) {
        const dropped = [];
        const entries = [...list.children];
        const isTooWide = (entry) => entry.offsetWidth > list.clientWidth;

        list.dataset.droppedColumns = "";

        for (const column of this.#columns) {
            if (!entries.some(isTooWide)) return;

            dropped.push(column);
            list.dataset.droppedColumns = dropped.join(" ");
        }
    }
}
