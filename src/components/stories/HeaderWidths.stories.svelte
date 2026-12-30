<script module>
    import jsyaml from "js-yaml";
    import skillsYaml from "@data/skills.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";
    import { expect, waitFor, within } from "storybook/test";

    import { TIME_OF_DAY } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { defaultView, defaultViewport } from "@viewport";

    import GameState from "../GameState.svelte";
    import { scrollPastName } from "./Header.stories.svelte";
    import { nameLength, textLength, findLongest } from "./longest-text.js";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "./test-case.js";
    import {
        loadGame,
        renderPage as renderPersona,
        personaPage,
    } from "../personas/stories/PersonaDetail.stories.svelte";
    import { renderPage as renderSkill } from "@routes/skills/[name]/stories/SkillPage.stories.svelte";

    const personas = Persona.everyFromYAML(personasYaml);
    const skillNames = Object.keys(jsyaml.load(skillsYaml));
    const longestPersona = findLongest(personas, { by: nameLength });
    const longestSkillName = findLongest(skillNames, { by: textLength });

    const timesOfDay = Object.values(TIME_OF_DAY);
    const december12 = new Date(2009, 11, 12);

    class HeaderTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "app-header");

            this.header = new Header(element);
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_date_level_and_tabs_have_their_own_space() {
            const { gameState, playerLevel, tabs } = this.header;

            await expectDiscreteBoundaries(gameState, playerLevel, ...tabs);
        }

        async test_level_is_beside_the_date() {
            const { gameState, playerLevel } = this.header;

            await expect(playerLevel).toBeAdjacentTo(gameState);
            await expect(playerLevel).toBeRightOf(gameState);
        }

        async test_level_is_as_tall_as_the_date() {
            const { gameState, playerLevel } = this.header;

            await expect(playerLevel).toHaveSameHeightAs(gameState);
        }

        async test_level_buttons_are_finger_pressable() {
            const { lower, raise } = this.header;

            await expect(lower).toBeFingerPressable();
            await expect(raise).toBeFingerPressable();
        }

        async test_level_buttons_stay_put_from_9_to_10() {
            const { level, lower, raise } = this.header;

            const { left: lowerLeft } = lower.getBoundingClientRect();
            const { left: raiseLeft } = raise.getBoundingClientRect();

            await expect(level).toHaveTextContent("9");

            raise.click();
            await waitFor(() => expect(level).toHaveTextContent("10"));

            await expect(lower.getBoundingClientRect().left).toBe(lowerLeft);
            await expect(raise.getBoundingClientRect().left).toBe(raiseLeft);
        }
    }

    class iPhoneTestCase extends HeaderTestCase {
        async test_tabs_are_below_the_level() {
            const { nav, playerLevel } = this.header;

            await expect(nav).toBeBelow(playerLevel);
        }
    }

    class WiderThanPhoneTestCase extends HeaderTestCase {
        async test_tabs_are_beside_the_level() {
            const { nav, playerLevel } = this.header;

            await expect(nav).toBeAdjacentTo(playerLevel);
        }
    }

    class ScrolledNameTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "app-header");
            const name = domSearch(this.canvasElement, "small-screen-title");

            this.header = new Header(element);
            this.heightBeforeScroll = element.offsetHeight;
            this.name = new ScrolledName(name);

            scrollPastName();
            await this.name.finishShowing();
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_whole_name_fits() {
            await expectTextToFit(this.name.element, this.header);
        }

        async test_name_level_and_tabs_have_their_own_space() {
            const { playerLevel, tabs } = this.header;
            const { element: name } = this.name;

            await expectDiscreteBoundaries(name, playerLevel, ...tabs);
        }

        async test_header_keeps_its_height() {
            const { element } = this.header;

            await expect(element.offsetHeight).toBe(this.heightBeforeScroll);
        }
    }

    class NarrowerThanComputerScrolledNameTestCase extends ScrolledNameTestCase {
        async test_date_is_hidden() {
            await expect(this.header.gameState).not.toBeVisible();
        }

        async test_name_is_at_the_right() {
            const { text, element } = this.name;

            await expect(text).rightAlignedWith(element);
        }

        async test_date_is_back_at_the_top_of_the_page() {
            const { gameState } = this.header;

            window.scrollTo({ top: 0, behavior: "instant" });

            await waitFor(() => expect(gameState).toBeVisible());
        }
    }

    class ComputerScrolledNameTestCase extends ScrolledNameTestCase {
        async test_date_shows() {
            await expect(this.header.gameState).toBeVisible();
        }

        async test_name_is_centered() {
            const { text, element } = this.name;

            await expect(text).toBeCenteredWithin(element);
        }
    }

    class TimeOfDayTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.gameStates = this.canvasElement.querySelectorAll(".game-state");
        }

        async test_every_time_of_day_has_a_date() {
            await expect(this.gameStates).toHaveLength(timesOfDay.length);
        }

        async test_dates_are_one_width() {
            const [firstGameState] = this.gameStates;

            for (const gameState of this.gameStates) {
                await this.subTest(gameState.textContent, async () => {
                    await expect(gameState).alignedWith(firstGameState);
                });
            }
        }

        async test_dates_fit_on_one_line() {
            for (const gameState of this.gameStates) {
                await this.subTest(gameState.textContent, async () => {
                    for (const text of gameState.children) {
                        await expectTextToFit(text, { element: gameState });
                    }

                    await expect(gameState).not.toBeWrapped();
                });
            }
        }
    }

    class Header {
        constructor(element) {
            this.element = element;
        }

        get gameState() {
            return domSearch(this.element, ".game-state");
        }

        get playerLevel() {
            return domSearch(this.element, "player-level");
        }

        get level() {
            return domSearch(this.playerLevel, "level");
        }

        get lower() {
            const lowerYourLevel = { name: "Lower your level" };

            return within(this.element).getByRole("button", lowerYourLevel);
        }

        get raise() {
            const raiseYourLevel = { name: "Raise your level" };

            return within(this.element).getByRole("button", raiseYourLevel);
        }

        get nav() {
            return domSearch(this.element, "nav");
        }

        get tabs() {
            return this.nav.querySelectorAll("tab");
        }
    }

    class ScrolledName {
        constructor(element) {
            this.element = element;
        }

        get text() {
            const text = document.createRange();

            text.selectNodeContents(this.element);

            return text;
        }

        async finishShowing() {
            await waitFor(() => expect(this.element).toBeVisible());

            const transitions = this.element.getAnimations();

            await Promise.all(transitions.map(({ finished }) => finished));
        }
    }

    const { Story } = defineMeta({
        title: "header/widths",
        tags: ["!test"],
        render: renderPersona,
        beforeEach: loadGame,
        args: { name: fixture.jackFrost.name },
        decorators: [defaultViewport],
        ...defaultView({ page: personaPage, save: { player_level: 9 } }),
    });
</script>

{#snippet tallPersonaPage(args)}
    {@render renderPersona(args)}
    <div style:height="100vh"></div>
{/snippet}

{#snippet tallSkillPage(args)}
    {@render renderSkill(args)}
    <div style:height="100vh"></div>
{/snippet}

{#snippet everyTimeOfDay()}
    {#each timesOfDay as timeOfDay (timeOfDay)}
        <app-header>
            <group>
                <GameState game={{ date: december12, timeOfDay }} />
            </group>
        </app-header>
    {/each}
{/snippet}

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPhone landscape"
    globals={{ viewport: { value: "iphone14pro", isRotated: true } }}
    template={tallPersonaPage}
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

<Story
    name="iPhone, the longest Persona name scrolled in"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestPersona.name }}
    template={tallPersonaPage}
    play={storyTest(NarrowerThanComputerScrolledNameTestCase)}
/>

<Story
    name="iPhone, the longest skill name scrolled in"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestSkillName }}
    template={tallSkillPage}
    play={storyTest(NarrowerThanComputerScrolledNameTestCase)}
/>

<Story
    name="iPad, the longest name scrolled in"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestSkillName }}
    template={tallSkillPage}
    play={storyTest(NarrowerThanComputerScrolledNameTestCase)}
/>

<Story
    name="computer, the longest name scrolled in"
    tags={["!dev", "computer"]}
    args={{ name: longestSkillName }}
    template={tallSkillPage}
    play={storyTest(ComputerScrolledNameTestCase)}
/>

<Story
    name="every time of day"
    tags={["iPhone", "iPadPortrait", "computer"]}
    template={everyTimeOfDay}
    play={storyTest(TimeOfDayTestCase)}
/>
