<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, defaultViewport } from "@viewport";

    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
    } from "./test-case.js";
    import {
        schedulePage,
        renderSchedule,
        conflictingSave,
        save as localSave,
    } from "./SaveConflict.stories.svelte";

    class SaveConflictTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "save-conflict");
            this.dialog = new SaveConflictDialog(element);
        }

        async test_page_and_dialog_fit_the_screen() {
            const overlay = domSearch(this.canvasElement, "overlay");

            await expect(document.documentElement).not.toOverflow();
            await expect(this.dialog.element).containedInside(overlay);
        }

        async test_question_fits_above_the_saves() {
            const { question, saves } = this.dialog;
            const [local, cloud] = saves;

            await expectTextToFit(question, this.dialog);
            await expect(local.element).toBeBelow(question);
            await expect(cloud.element).toBeBelow(question);
        }

        async test_saves_and_their_text_fit_in_the_dialog() {
            for (const save of this.dialog.saves) {
                const { element, lastSaved, time, button } = save;

                await this.subTest(lastSaved.textContent, async () => {
                    await expect(element).containedInside(this.dialog.element);

                    await expectTextToFit(lastSaved, save);
                    await expectTextToFit(time, save);
                    await expectTextToFit(button, save);
                });
            }
        }

        async test_button_is_below_the_time() {
            for (const { lastSaved, time, button } of this.dialog.saves) {
                await this.subTest(lastSaved.textContent, async () => {
                    await expect(button).toBeBelow(time);
                });
            }
        }

        async test_button_is_finger_pressable() {
            for (const { lastSaved, button } of this.dialog.saves) {
                await this.subTest(lastSaved.textContent, async () => {
                    await expect(button).toBeFingerPressable();
                });
            }
        }
    }

    class iPhoneTestCase extends SaveConflictTestCase {
        async test_saves_line_up_one_below_the_other() {
            const [local, cloud] = this.dialog.saves;

            await expect(cloud.element).toBeBelow(local.element);
            await expect(cloud.element).alignedWith(local.element);
        }
    }

    class WiderThanPhoneTestCase extends SaveConflictTestCase {
        async test_saves_line_up_beside_each_other() {
            const [local, cloud] = this.dialog.saves;

            await expect(cloud.element).toBeRightOf(local.element);
            await expect(cloud.element).toHaveSameHeightAs(local.element);
            await expect(cloud.button).toShareBaselineWith(local.button);
        }
    }

    class SaveConflictDialog {
        constructor(element) {
            this.element = element;
        }

        get question() {
            return domSearch(this.element, "header");
        }

        get saves() {
            const elements = [...this.element.querySelectorAll("save")];

            return elements.map((element) => new Save(element));
        }
    }

    class Save {
        constructor(element) {
            this.element = element;
        }

        get lastSaved() {
            return domSearch(this.element, "last-saved");
        }

        get time() {
            return domSearch(this.element, "time");
        }

        get button() {
            return domSearch(this.element, "button");
        }
    }

    const { Story } = defineMeta({
        title: "schedule/saveConflict/layout",
        tags: ["!test"],
        render: renderSchedule,
        decorators: [defaultViewport],
        ...defaultView({
            page: schedulePage,
            save: localSave,
            conflictingSave,
        }),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(WiderThanPhoneTestCase)}
/>
