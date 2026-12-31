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

            this.header = domSearch(this.canvasElement, "app-header");
            this.gameState = domSearch(this.header, ".game-state");
            this.playerLevel = domSearch(this.header, "player-level");
        }
    }

    class LevelTestCase extends HeaderTestCase {
        async test_level_ends_at_the_right_inset() {
            const { right } = this.header.getBoundingClientRect();
            const { paddingRight } = getComputedStyle(this.header);
            const level = this.playerLevel.getBoundingClientRect();

            await expect(level.right).toBeCloseTo(
                right - parseFloat(paddingRight),
            );
        }

        async test_level_buttons_stay_put_from_9_to_10() {
            const level = domSearch(this.playerLevel, "level");
            const [lower, raise] = within(this.playerLevel).getAllByRole(
                "button",
            );

            const { left: lowerLeft } = lower.getBoundingClientRect();
            const { left: raiseLeft } = raise.getBoundingClientRect();

            await expect(level).toHaveTextContent("9");

            raise.click();
            await waitFor(() => expect(level).toHaveTextContent("10"));

            await expect(lower.getBoundingClientRect().left).toBe(lowerLeft);
            await expect(raise.getBoundingClientRect().left).toBe(raiseLeft);
        }
    }

    class ScrolledNameTestCase extends HeaderTestCase {
        async setupClass() {
            await super.setupClass();

            this.name = domSearch(this.canvasElement, "small-screen-title");

            scrollPastName();
            await waitFor(() => expect(this.name).toBeVisible());
        }

        async test_name_fits_between_the_level_and_the_tabs() {
            const nav = domSearch(this.header, "nav");
            const tabs = within(nav).getAllByRole("link");

            await expectTextToFit(this.name, { element: this.header });
            await expectDiscreteBoundaries(
                this.name,
                this.playerLevel,
                ...tabs,
            );
        }
    }

    class ShortNameTestCase extends ScrolledNameTestCase {
        async test_date_still_shows() {
            await expect(this.gameState).toBeVisible();
        }
    }

    class TimeOfDayTestCase extends TestCase {
        async test_dates_are_one_width() {
            await document.fonts.ready;

            const gameStates =
                this.canvasElement.querySelectorAll(".game-state");
            const [firstGameState] = gameStates;

            await expect(gameStates).toHaveLength(timesOfDay.length);

            for (const gameState of gameStates) {
                await this.subTest(gameState.textContent, async () => {
                    await expect(gameState).alignedWith(firstGameState);
                });
            }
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
    play={storyTest(LevelTestCase)}
/>

<Story
    name="iPhone landscape"
    globals={{ viewport: { value: "iphone14pro", isRotated: true } }}
    template={tallPersonaPage}
/>

<Story
    name="iPhone, the longest Persona name scrolled in"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestPersona.name }}
    template={tallPersonaPage}
    play={storyTest(ScrolledNameTestCase)}
/>

<Story
    name="iPad, the longest skill name scrolled in"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestSkillName }}
    template={tallSkillPage}
    play={storyTest(ScrolledNameTestCase)}
/>

<Story
    name="iPad, a short skill name scrolled in"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: "Agi" }}
    template={tallSkillPage}
    play={storyTest(ShortNameTestCase)}
/>

<Story
    name="computer, the longest skill name scrolled in"
    tags={["!dev", "computer"]}
    args={{ name: longestSkillName }}
    template={tallSkillPage}
    play={storyTest(ScrolledNameTestCase)}
/>

<Story
    name="every time of day"
    tags={["iPhone", "iPadPortrait", "computer"]}
    template={everyTimeOfDay}
    play={storyTest(TimeOfDayTestCase)}
/>
