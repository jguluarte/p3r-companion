<script module>
    import { expect, userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { defaultView, defaultViewport } from "@viewport";

    import { prepareGame } from "@components/stories/game.js";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";
    import {
        RegisterPersonaTestCase,
    } from "@components/personas/stories/register-persona-test-case.js";

    import {
        loadGame,
        formParty,
        renderPage,
        personasPage,
        eightRegistered,
    } from "./PersonasPage.stories.svelte";

    const isDLC = (persona) => persona.isDLC;
    const arcanaLength = ({ arcana }) => arcana.length;

    const personas = Persona.everyFromYAML(personasYaml);

    const everyPersonaShown = { save: { show_all_personas: true } };
    const everyDLCPersonaShown = { save: { show_dlc_personas: true } };
    const personaWithLongestName = findLongest(personas, { by: nameLength });
    const longestPersonas = [
        personaWithLongestName,
        findLongest(personas, { by: wordLength }),
        findLongest(personas, { by: arcanaLength }),
    ];
    const longestDLCPersonas = [
        findLongest(personas.filter(isDLC), { by: nameLength }),
    ];

    const findPersona = (name) => personas.find((p) => p.name === name);

    const arsene = findPersona("Arsene");
    const omoikane = findPersona("Omoikane");
    const onmoraki = findPersona("Onmoraki");
    const pisaca = findPersona("Pisaca");
    const inugami = findPersona("Inugami");
    const kaguya = findPersona("Kaguya");

    class PersonaListTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.list = domSearch(this.canvasElement, "persona-list");
            this.personas = this.findEntries();
        }

        findEntries() {
            const elements = [...this.list.querySelectorAll("persona")];

            return elements.map((element) => new PersonaEntry(element));
        }

        async expectTagsToBeHidden() {
            const { game } = page.data;
            const dlcPersonas = game.personas.filter(isDLC);
            const tags = this.list.querySelectorAll("tag");

            await expect(tags).toHaveLength(dlcPersonas.length);

            for (const tag of tags) await expect(tag).not.toBeVisible();
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_persona_has_an_entry() {
            const { game } = page.data;

            await expect(this.personas).toHaveLength(game.personas.length);
        }

        async test_entries_fit_in_the_list() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expect(persona.element).containedInside(this.list);
                });
            }
        }

        async test_names_fit_in_their_entries() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expectTextToFit(persona.name, persona);
                });
            }
        }

        async test_cards_have_their_own_space() {
            for (const { name, card, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expectDiscreteBoundaries(card, name);
                    await expectDiscreteBoundaries(card, affinities);
                });
            }
        }

        async test_level_is_between_the_card_and_the_name() {
            for (const persona of this.personas) {
                const { name, card, level } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(level, persona);
                    await expect(level).toBeAdjacentTo(card);
                    await expect(level).toBeAdjacentTo(name);
                    await expect(level).toBeRightOf(card);
                    await expect(name).toBeRightOf(level);
                });
            }
        }

        async test_level_and_name_are_under_their_headings() {
            const levelHeading = domSearch(this.list, "columns level");
            const nameHeading = domSearch(this.list, "columns heading");

            await expect(levelHeading).not.toOverflow();

            for (const { name, level } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(level).rightAlignedWith(levelHeading);
                    await expect(name).leftAlignedWith(nameHeading);
                });
            }
        }

        async test_cards_are_finger_pressable() {
            for (const { name, cardButton } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(cardButton).toBeFingerPressable();
                    await expect(cardButton).toBeHoverable();
                    await expectDiscreteBoundaries(cardButton, name);
                });
            }
        }
    }

    class PartyTestCase extends PersonaListTestCase {
        async setupClass() {
            await super.setupClass();

            this.party = this.personas.filter((p) => p.isInParty);
        }

        async test_four_personas_are_marked() {
            await expect(this.party).toHaveLength(4);
        }

        async test_marks_are_on_the_top_left_corner_of_their_cards() {
            for (const { name, card, partyMark } of this.party) {
                await this.subTest(name.textContent, async () => {
                    await expect(partyMark).toCoverTopLeftCornerOf(card);
                });
            }
        }

        async test_marks_start_below_the_row_above() {
            for (const { name, element, partyMark } of this.party) {
                await this.subTest(name.textContent, async () => {
                    const rowAbove = element.previousElementSibling;

                    await expect(partyMark).toBeBelow(rowAbove);
                });
            }
        }

        async test_marks_have_their_own_space() {
            for (const { name, level, partyMark } of this.party) {
                await this.subTest(name.textContent, async () => {
                    await expect(partyMark).containedInside(document.body);
                    await expect(partyMark).toBeFullyVisible();
                    await expectDiscreteBoundaries(partyMark, level, name);
                });
            }
        }
    }

    class iPhoneTestCase extends PersonaListTestCase {
        async test_names_fit_on_one_line() {
            for (const { name } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).not.toBeWrapped();
                });
            }
        }
    }

    class ArcanaTestCase extends PersonaListTestCase {
        async test_arcana_fits_on_one_line() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expectTextToFit(persona.arcana, persona);
                    await expect(persona.arcana).not.toBeWrapped();
                });
            }
        }

        async test_arcana_and_affinities_are_beside_the_name() {
            for (const { name, card, arcana, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).toBeAdjacentTo(name);
                    await expect(affinities).toBeAdjacentTo(name);
                    await expectDiscreteBoundaries(card, arcana);
                    await expectDiscreteBoundaries(name, arcana, affinities);
                });
            }
        }

        async test_arcana_is_under_its_heading() {
            const heading = domSearch(this.list, "columns arcana heading");

            for (const { name, arcana } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).leftAlignedWith(heading);
                });
            }
        }

        async expectNamesAdjacentToTags() {
            for (const persona of this.personas) {
                const { name, arcana, tag, affinities } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(tag, persona);
                    await expect(tag).toBeAdjacentTo(name);
                    await expectDiscreteBoundaries(
                        name,
                        arcana,
                        tag,
                        affinities,
                    );
                });
            }
        }
    }

    class WiderThanPhoneTestCase extends ArcanaTestCase {
        async test_affinities_are_under_their_headings() {
            const headings = domSearch(this.list, "columns");

            for (const { name, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expectAffinityAlignment(affinities, headings);
                });
            }
        }

        async test_affinities_can_be_hovered() {
            for (const { name, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(affinities.lastElementChild).toBeHoverable();
                });
            }
        }
    }

    class NoRoomForArcanaTestCase extends iPhoneTestCase {
        async test_tags_are_not_drawn() {
            await this.expectTagsToBeHidden();
        }

        async test_arcana_is_not_drawn() {
            const heading = domSearch(this.list, "columns arcana heading");

            await expect(heading).not.toBeVisible();

            for (const { name, arcana } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).not.toBeVisible();
                });
            }
        }

        async test_affinities_are_beside_the_name() {
            for (const { name, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(affinities).toBeAdjacentTo(name);
                    await expectDiscreteBoundaries(name, affinities);
                });
            }
        }
    }

    class ArcanaReturnsTestCase extends NoRoomForArcanaTestCase {
        constructor(story) {
            super(story);

            this.searchBox = story.canvas.getByRole("searchbox");
        }

        async test_arcana_returns_while_pisaca_is_not_listed() {
            const heading = domSearch(this.list, "columns arcana heading");

            await userEvent.type(this.searchBox, omoikane.name);

            const entries = this.findEntries();
            await expect(entries).toHaveLength(1);

            const [{ name, arcana, affinities }] = entries;
            await expect(arcana).toBeVisible();
            await expect(arcana).leftAlignedWith(heading);
            await expectDiscreteBoundaries(name, arcana, affinities);

            await userEvent.clear(this.searchBox);
            await expect(heading).not.toBeVisible();
        }
    }

    class RoomForTagTestCase extends ArcanaTestCase {
        async test_tag_is_beside_the_name() {
            await this.expectNamesAdjacentToTags();
        }
    }

    class NoRoomForTagTestCase extends ArcanaTestCase {
        async test_tags_are_not_drawn() {
            await this.expectTagsToBeHidden();
        }
    }

    class WiderThanPhoneDLCTestCase extends WiderThanPhoneTestCase {
        async test_tag_is_beside_the_name() {
            await this.expectNamesAdjacentToTags();
        }
    }

    class PersonaEntry {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name a");
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get level() {
            return domSearch(this.element, "level");
        }

        get isInParty() {
            return this.card.dataset.inParty === "true";
        }

        get cardButton() {
            return domSearch(this.card, "button");
        }

        get partyMark() {
            return domSearch(this.card, "party-mark");
        }

        get affinities() {
            return domSearch(this.element, "elemental-affinities");
        }

        get arcana() {
            return domSearch(this.element, "arcana name");
        }

        get tag() {
            return domSearch(this.element, "tag.dlc");
        }
    }

    async function expectAffinityAlignment(affinities, headings) {
        for (const element of Object.values(RESISTIBLE_ELEMENT)) {
            const selector = `[data-element="${element}"]`;
            const affinity = domSearch(affinities, selector);
            const heading = domSearch(headings, selector);

            await expect(affinity).alignedWith(heading);
        }
    }

    const { Story } = defineMeta({
        title: "personas/listView/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        decorators: [defaultViewport],
        ...defaultView({ page: personasPage }),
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

<Story
    name="iPhone, with four in the party"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={eightRegistered}
    beforeEach={formParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="iPad, with four in the party"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={eightRegistered}
    beforeEach={formParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="computer, with four in the party"
    tags={["!dev", "computer"]}
    parameters={eightRegistered}
    beforeEach={formParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="iPhone, room for Arsene's tag"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: [arsene] })}
    play={storyTest(RoomForTagTestCase)}
/>

<Story
    name="iPhone, no room for Kaguya's tag beside Omoikane"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: [arsene, omoikane, kaguya] })}
    play={storyTest(NoRoomForTagTestCase)}
/>

<Story
    name="iPhone, room for Omoikane's and Onmoraki's Arcana"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    beforeEach={prepareGame({ personas: [omoikane, onmoraki] })}
    play={storyTest(ArcanaTestCase)}
/>

<Story
    name="iPhone, no room for Pisaca's Arcana"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: [arsene, omoikane, pisaca] })}
    play={storyTest(ArcanaReturnsTestCase)}
/>

<Story
    name="iPhone, the widest Arcana name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    beforeEach={prepareGame({ personas: [inugami] })}
    play={storyTest(ArcanaTestCase)}
/>

<Story
    name="iPhone, the longest names"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPhone, registering the longest name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: [personaWithLongestName] })}
    play={storyTest(RegisterPersonaTestCase)}
/>

<Story
    name="iPad, the longest names"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer, the longest names"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="iPhone, the longest DLC name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(NoRoomForArcanaTestCase)}
/>

<Story
    name="iPad, the longest DLC name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(WiderThanPhoneDLCTestCase)}
/>

<Story
    name="computer, the longest DLC name"
    tags={["!dev", "computer"]}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(WiderThanPhoneDLCTestCase)}
/>
