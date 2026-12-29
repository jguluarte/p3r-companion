<script module>
    import { expect } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { domSearch } from "@components/stories/layout-test.js";
    import {
        TestCase,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";

    import {
        log,
        loadGame,
        renderPage,
        schedulePage,
    } from "./SchedulePage.stories.svelte";

    class ScheduleTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const { game, timeline } = page.data;

            this.incompleteActivities = timeline.activities.filter(
                (activity) => !game.isCompleted(activity),
            );

            this.days = this.findEntries("day", DayEntry);
            this.activities = this.findEntries("activity", ActivityEntry);
            this.rankUps = this.findEntries("activity:has(rank)", RankUpEntry);
            this.answers = this.findEntries("answer", AnswerEntry);
            this.personas = this.findEntries("persona", PersonaEntry);
        }

        findEntries(selector, Entry) {
            const elements = [...this.canvasElement.querySelectorAll(selector)];

            return elements.map((element) => new Entry(element));
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_incomplete_activity_has_an_entry() {
            const { activities, incompleteActivities } = this;

            await expect(activities).toHaveLength(incompleteActivities.length);
        }

        async test_every_rank_up_has_a_rank() {
            const rankUps = this.incompleteActivities.filter(
                ({ hasRankUp }) => hasRankUp,
            );

            await expect(this.rankUps).toHaveLength(rankUps.length);
        }

        async test_every_answer_has_an_entry() {
            const answers = this.incompleteActivities.flatMap(
                ({ answers = [] }) => answers,
            );

            await expect(this.answers).toHaveLength(answers.length);
        }

        async test_every_persona_has_an_entry() {
            const personas = this.incompleteActivities.flatMap(
                ({ personas = [] }) => personas,
            );

            await expect(this.personas).toHaveLength(personas.length);
        }

        async test_headings_fit_in_their_day() {
            for (const day of this.days) {
                await this.subTest(day.date.textContent, async () => {
                    for (const heading of day.headings) {
                        await expectTextToFit(heading, day);
                    }
                });
            }
        }

        async test_headings_have_their_own_space() {
            for (const { date, headings } of this.days) {
                await this.subTest(date.textContent, async () => {
                    await expectDiscreteBoundaries(...headings);
                });
            }
        }

        async test_activities_fit_in_their_day() {
            for (const { element, title, day } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(element).toFitInside(day);
                });
            }
        }

        async test_activities_are_clear_of_their_time_of_day() {
            for (const { element, title, timeOfDay } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expectDiscreteBoundaries(element, timeOfDay);
                });
            }
        }

        async test_titles_fit_in_their_activity() {
            for (const activity of this.activities) {
                const { title } = activity;

                await this.subTest(title.textContent, async () => {
                    await expectTextToFit(title, activity);
                });
            }
        }

        async test_tags_fit_on_one_line() {
            for (const activity of this.activities) {
                const { title, tags } = activity;

                await this.subTest(title.textContent, async () => {
                    for (const tag of tags.children) {
                        await expectTextToFit(tag, activity);
                        await expect(tag).toFitOnOneLine();
                    }
                });
            }
        }

        async test_tags_have_their_own_space() {
            for (const { title, tags } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expectDiscreteBoundaries(...tags.children);
                });
            }
        }

        async test_checkbox_is_beside_the_first_tag() {
            for (const { title, tags, checkbox } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(checkbox).toBeBeside(tags.firstElementChild);
                    await expectDiscreteBoundaries(checkbox, tags, title);
                });
            }
        }

        async test_ranks_fit_on_one_line() {
            for (const rankUp of this.rankUps) {
                const { title, tags, rank } = rankUp;

                await this.subTest(title.textContent, async () => {
                    await expectTextToFit(rank, rankUp);
                    await expect(rank).toFitOnOneLine();
                    await expectDiscreteBoundaries(rank, title, tags);
                });
            }
        }

        async test_answers_are_beside_their_checkbox() {
            for (const answer of this.answers) {
                const { text, checkbox } = answer;

                await this.subTest(text.textContent, async () => {
                    await expectTextToFit(text, answer);
                    await expect(text).toBeBeside(checkbox);
                    await expectDiscreteBoundaries(checkbox, text);
                });
            }
        }

        async test_personas_are_beside_their_checkbox() {
            for (const { name, card, level, checkbox } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(card).toBeBeside(checkbox);
                    await expect(name).toBeBeside(checkbox);
                    await expectDiscreteBoundaries(checkbox, card, name, level);
                });
            }
        }

        async test_persona_names_and_levels_fit() {
            for (const persona of this.personas) {
                const { name, text, level } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(text, persona);
                    await expect(level).toFitOnOneLine();
                });
            }
        }
    }

    class iPhoneTestCase extends ScheduleTestCase {
        async test_activities_are_below_their_time_of_day() {
            for (const { element, title, timeOfDay } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(element).toBeBelow(timeOfDay);
                });
            }
        }

        async test_titles_are_below_their_tags() {
            for (const { title, tags } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(title).toBeBelow(tags);
                });
            }
        }
    }

    class WiderThanPhoneTestCase extends ScheduleTestCase {
        async test_activities_are_beside_the_date() {
            for (const { element, title, dayHeader } of this.activities) {
                await this.subTest(title.textContent, async () => {
                    await expect(element).toBeBeside(dayHeader);
                    await expectDiscreteBoundaries(element, dayHeader);
                });
            }
        }
    }

    class DayEntry {
        constructor(element) {
            this.element = element;
        }

        get date() {
            return domSearch(this.element, "date");
        }

        get headings() {
            return this.element.querySelectorAll(
                ":scope > header > *, time-slot > header > *",
            );
        }
    }

    class ActivityEntry {
        constructor(element) {
            this.element = element;
        }

        get day() {
            return this.element.closest("day");
        }

        get dayHeader() {
            return domSearch(this.day, "header");
        }

        get timeOfDay() {
            return domSearch(this.element.closest("time-slot"), "time-of-day");
        }

        get checkbox() {
            return domSearch(this.element, "input");
        }

        get tags() {
            return domSearch(this.element, "tags");
        }

        get title() {
            return domSearch(this.element, "text > header");
        }
    }

    class RankUpEntry extends ActivityEntry {
        get rank() {
            return domSearch(this.element, "rank");
        }
    }

    class AnswerEntry {
        constructor(element) {
            this.element = element;
        }

        get checkbox() {
            return domSearch(this.element, "input");
        }

        get text() {
            return domSearch(this.element, "text");
        }
    }

    class PersonaEntry {
        constructor(element) {
            this.element = element;
        }

        get checkbox() {
            return domSearch(this.element, "input");
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get text() {
            return domSearch(this.element, "text");
        }

        get name() {
            return domSearch(this.element, "a");
        }

        get level() {
            return domSearch(this.element, "level");
        }
    }

    const { Story } = defineMeta({
        title: "schedule/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        parameters: {
            save: { log },
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: schedulePage } },
        },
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
