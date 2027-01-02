<script module>
    import { defineMeta } from "@storybook/sveltekit";
    import { expect, waitFor, within } from "storybook/test";

    import { defaultView, defaultViewport } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { prepareGame } from "./game.js";
    import { renderHeader } from "./Settings.stories.svelte";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "./test-case.js";

    const onSchedule = { page: { route: { id: "/" } } };
    const onSkills = { page: { route: { id: "/skills" } } };

    const listNames = (links) =>
        links.map(({ textContent }) => textContent.trim());

    class TabsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.header = domSearch(this.canvasElement, "app-header");
            this.playerLevel = domSearch(this.header, "player-level");
            this.sections = within(domSearch(this.header, "nav"));
            this.tabs = this.sections.getAllByRole("link");
        }

        async test_tabs_fit_in_the_header() {
            for (const tab of this.tabs) {
                await this.subTest(tab.textContent, async () => {
                    await expectTextToFit(tab, { element: this.header });
                    await expect(tab).not.toBeWrapped();
                });
            }
        }

        async test_tabs_have_their_own_space() {
            await expectDiscreteBoundaries(this.playerLevel, ...this.tabs);
        }

        async test_tabs_are_finger_pressable() {
            for (const tab of this.tabs) {
                await this.subTest(tab.textContent, async () => {
                    await expect(tab).toBeFingerPressable();
                });
            }
        }
    }

    class EveryTabTestCase extends TabsTestCase {
        async test_every_tab_shows() {
            await expect(listNames(this.tabs)).toEqual([
                "Schedule",
                "Personas",
                "Party",
                "Social",
                "Skills",
            ]);
        }

        async test_there_is_no_hamburger() {
            await expect(this.sections.queryByRole("button")).toBeNull();
        }
    }

    class TabMenuTestCase extends TabsTestCase {
        async setupClass() {
            await super.setupClass();

            this.hamburger = this.sections.getByRole("button");
        }

        async setup() {
            this.hamburger.click();
            this.menu = await this.sections.findByRole("list");
        }

        async teardown() {
            domSearch(this.header, "overlay").click();
            await waitFor(() => expect(this.menu).not.toBeInTheDocument());
        }

        get menuNames() {
            return listNames(within(this.menu).getAllByRole("link"));
        }

        async test_hamburger_is_after_the_last_tab() {
            const lastTab = this.tabs.at(-1);

            await expect(this.hamburger).toBeAdjacentTo(lastTab);
            await expect(this.hamburger).toBeRightOf(lastTab);
        }

        async test_hamburger_is_finger_pressable() {
            await expect(this.hamburger).toBeFingerPressable();
        }

        async test_menu_fits_on_the_screen() {
            await expect(this.menu).toBeBelow(this.hamburger);
            await expect(this.menu).containedInside(document.documentElement);
        }
    }

    class ScheduleTestCase extends TabMenuTestCase {
        async test_the_first_three_tabs_show() {
            const names = ["Schedule", "Personas", "Party"];

            await expect(listNames(this.tabs)).toEqual(names);
        }

        async test_the_last_two_are_in_the_menu() {
            await expect(this.menuNames).toEqual(["Social", "Skills"]);
        }
    }

    class SkillsTestCase extends TabMenuTestCase {
        async test_skills_is_the_last_tab() {
            const names = ["Schedule", "Personas", "Skills"];

            await expect(listNames(this.tabs)).toEqual(names);
        }

        async test_party_is_first_in_the_menu() {
            await expect(this.menuNames).toEqual(["Party", "Social"]);
        }
    }

    const { Story } = defineMeta({
        title: "header/tabs",
        component: Header,
        tags: ["!test"],
        render: renderHeader,
        beforeEach: prepareGame({ schedule: april21.activities }),
        args: { showActiveSchedule() {} },
        decorators: [defaultViewport],
        ...defaultView(onSchedule),
    });
</script>

{#snippet zoomedHeader(args)}
    <div style:zoom="115%">{@render renderHeader(args)}</div>
{/snippet}

<Story
    name="Every tab fits"
    tags={["iPhone", "iPadPortrait", "computer"]}
    play={storyTest(EveryTabTestCase)}
/>

<Story
    name="The page is zoomed to 115%"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    template={zoomedHeader}
    play={storyTest(ScheduleTestCase)}
/>

<Story
    name="The page is zoomed to 115%, on Skills"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={onSkills}
    template={zoomedHeader}
    play={storyTest(SkillsTestCase)}
/>
