import { userEvent } from "storybook/test";

export async function addFilter(canvas, typed, filter) {
    await userEvent.type(canvas.getByRole("searchbox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: filter }));
}
