import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import ErrorPage from "../+error.svelte";

const page = vi.hoisted(() => ({}));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);

describe("a page that can't be shown", () => {
    test("shows the error's status and message", () => {
        const message = "No skill is named Nope";

        page.status = 404;
        page.error = { message };

        const { container } = render(ErrorPage);

        expect(container.querySelector("header").textContent).toBe("404");
        expect(container.querySelector("message").textContent).toBe(message);
    });
});
