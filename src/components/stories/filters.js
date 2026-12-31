import { within, userEvent } from "storybook/test";

export async function openFilters({ canvas }) {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));

    return within(canvas.getByRole("dialog", { name: "Filters" }));
}

export async function closeFilters(filterList) {
    await userEvent.click(filterList.getByRole("button", { name: "Close" }));
}
