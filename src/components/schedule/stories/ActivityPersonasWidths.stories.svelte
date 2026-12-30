<script module>
    import { tick } from "svelte";
    import { expect } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import Month from "../Month.svelte";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";

    import {
        loadGame,
        registering,
        createParameters,
    } from "./ActivityPersonas.stories.svelte";

    const pixieAndOmoikane = { persona: ["Pixie", "Omoikane"] };

    class ShowCompletedTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const selector = "activity:has(personas)";
            const elements = this.canvasElement.querySelectorAll(selector);

            this.activities = [...elements].map(
                (element) => new ActivityEntry(element),
            );
        }

        async test_every_activity_has_a_button() {
            const { activities } = registering;
            const buttons = this.activities.map(({ button }) => button);

            await expect(buttons).toHaveLength(activities.length);
        }

        async test_title_and_button_fit_on_one_line() {
            for (const activity of this.activities) {
                const { title, button, day } = activity;

                await this.subTest(title.textContent, async () => {
                    await expectTextToFit(title, activity);
                    await expect(button).containedInside(day);
                    await expect(button).toBeFullyVisible();
                    await expect(title).not.toBeWrapped();
                    await expect(button).not.toBeWrapped();
                });
            }
        }

        async test_button_is_beside_the_title() {
            for (const { title, tags, button } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(button).toShareBaselineWith(title);
                    await expectDiscreteBoundaries(button, title, tags);
                });
            }
        }

        async test_list_stays_in_place_as_the_button_changes() {
            for (const activity of this.activities) {
                const { title, button, listOffset } = activity;

                await this.subTest(title.textContent, async () => {
                    button.click();
                    await tick();

                    await expect(button).toHaveTextContent("Hide completed");
                    await expect(activity.listOffset).toBe(listOffset);
                });
            }
        }

        async test_list_stays_in_place_without_the_button() {
            const { settings } = page.data.game;

            for (const activity of this.activities) {
                const { title, listOffset } = activity;

                await this.subTest(title.textContent, async () => {
                    settings.shouldShowCompleted = true;
                    await tick();
                    const offsetWithoutButton = activity.listOffset;

                    settings.shouldShowCompleted = false;
                    await tick();

                    await expect(offsetWithoutButton).toBe(listOffset);
                });
            }
        }
    }

    class iPhoneTestCase extends ShowCompletedTestCase {
        async test_button_right_aligns_with_day_button() {
            for (const { title, button, dayButton } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(button).rightAlignedWith(dayButton);
                });
            }
        }
    }

    class ActivityEntry {
        constructor(element) {
            this.element = element;
        }

        get day() {
            return this.element.closest("day");
        }

        get dayButton() {
            return domSearch(this.day, "time-slot > header > button");
        }

        get title() {
            return domSearch(this.element, "text > header");
        }

        get tags() {
            return domSearch(this.element, "tags");
        }

        get button() {
            return domSearch(this.element, "button");
        }

        get listOffset() {
            const list = domSearch(this.element, "personas");
            const { top } = this.element.getBoundingClientRect();

            return list.getBoundingClientRect().top - top;
        }
    }

    const { Story } = defineMeta({
        title: "schedule/activity/personas/widths",
        tags: ["!test"],
        render: renderDay,
        beforeEach: loadGame,
        parameters: {
            viewport: { options: INITIAL_VIEWPORTS },
            ...createParameters(pixieAndOmoikane),
        },
    });
</script>

{#snippet renderDay()}
    <main>
        <Month days={[registering]} />
    </main>
{/snippet}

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
    play={storyTest(ShowCompletedTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(ShowCompletedTestCase)}
/>
