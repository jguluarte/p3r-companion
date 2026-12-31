import { within, userEvent } from "storybook/test";

export async function openFilters({ canvas }) {
    const search = canvas.queryByRole("button", { name: "Search" });

    if (search) await userEvent.click(search);

    return within(canvas.getByLabelText("Search", { selector: "filter-list" }));
}

export async function closeFilters(filterList) {
    const close = filterList.queryByRole("button", { name: "Close" });

    if (close) await userEvent.click(close);
}

export async function searchByName(context, text) {
    const filterList = await openFilters(context);
    const name = filterList.getByPlaceholderText("Filter by name");

    await userEvent.type(name, text);
    await closeFilters(filterList);
}

export async function openFiltersAfterScrolling(context) {
    const scrolled = new Promise((resolve) => {
        window.addEventListener("scroll", resolve, { once: true });
    });

    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    await scrolled;

    await userEvent.click(
        await context.canvas.findByRole("button", { name: "Search" }),
    );
}
