import { expect, userEvent } from "storybook/test";

import { TestCase, domSearch } from "@components/stories/test-case.js";

export class RegisterPersonaTestCase extends TestCase {
    async setupClass() {
        await document.fonts.ready;

        const card = domSearch(this.canvasElement, "persona button");
        await userEvent.click(card);

        this.popup = domSearch(this.canvasElement, "compendium-question");
        this.title = domSearch(this.popup, "header");
        this.buttons = [...this.popup.querySelectorAll("button")];
    }

    async test_popup_has_the_same_font_as_the_body() {
        const popup = getComputedStyle(this.popup);
        const body = getComputedStyle(document.body);

        await expect(popup.font).toBe(body.font);
        await expect(popup.letterSpacing).toBe(body.letterSpacing);
    }

    async test_title_and_buttons_fit_in_the_popup() {
        for (const element of [this.title, ...this.buttons]) {
            await this.subTest(element.textContent, async () => {
                await expect(element).containedInside(this.popup);
                await expect(element).not.toOverflow();
            });
        }
    }

    async test_buttons_can_be_pressed() {
        for (const button of this.buttons) {
            await this.subTest(button.textContent, async () => {
                await expect(button).toBeHoverable();
            });
        }
    }

    async test_overlay_can_be_pressed_beside_the_popup() {
        const overlay = domSearch(this.canvasElement, "dialog overlay");

        await expect(document.elementFromPoint(1, 1)).toBe(overlay);
    }

    async test_button_labels_fit_on_one_line() {
        await expect(this.buttons).toHaveLength(2);

        for (const button of this.buttons) {
            await this.subTest(button.textContent, async () => {
                await expect(button).not.toBeWrapped();
            });
        }
    }
}
