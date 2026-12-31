<script module>
    import { expect, within } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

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

    class TabsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.header = domSearch(this.canvasElement, "app-header");
            this.playerLevel = domSearch(this.header, "player-level");
            this.sections = within(domSearch(this.header, "nav"));
            this.tabs = this.sections.getAllByRole("link");
        }

        get tabNames() {
            return this.tabs.map(({ textContent }) => textContent.trim());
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
    }

    class EveryTabTestCase extends TabsTestCase {
        async test_every_tab_shows() {
            await expect(this.tabNames).toEqual([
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

        async test_hamburger_is_after_the_last_tab() {
            const lastTab = this.tabs.at(-1);

            await expect(this.hamburger).toBeAdjacentTo(lastTab);
            await expect(this.hamburger).toBeRightOf(lastTab);
        }

        async test_hamburger_is_finger_pressable() {
            await expect(this.hamburger).toBeFingerPressable();
        }

        async test_menu_fits_on_the_screen() {
            const menu = domSearch(this.header, "menu");

            this.hamburger.click();

            await expect(menu).toBeVisible();
            await expect(menu).toBeBelow(this.hamburger);
            await expect(menu).containedInside(document.documentElement);

            menu.hidePopover();
        }
    }

    class ScheduleTestCase extends TabMenuTestCase {
        async test_skills_is_in_the_menu() {
            await expect(this.tabNames).toEqual([
                "Schedule",
                "Personas",
                "Party",
                "Social",
            ]);
        }
    }

    class SkillsTestCase extends TabMenuTestCase {
        async test_skills_takes_the_last_tab() {
            await expect(this.tabNames).toEqual([
                "Schedule",
                "Personas",
                "Party",
                "Skills",
            ]);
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

<Story
    name="Every tab fits"
    tags={["computer"]}
    play={storyTest(EveryTabTestCase)}
/>

<Story
    name="Every tab fits, iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(EveryTabTestCase)}
/>

<Story
    name="Skills is in the menu"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(ScheduleTestCase)}
/>

<Story
    name="The current page is Skills, out of the menu"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={onSkills}
    play={storyTest(SkillsTestCase)}
/>
