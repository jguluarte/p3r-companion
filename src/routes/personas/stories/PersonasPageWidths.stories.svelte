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
        loadGame,
        renderPage,
        personasPage,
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

    class PersonaListTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.list = domSearch(this.canvasElement, "persona-list");

            const elements = [...this.list.querySelectorAll("persona")];
            this.personas = elements.map(
                (element) => new PersonaEntry(element),
            );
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

        async test_register_buttons_are_finger_pressable() {
            const unregistered = this.personas.filter((p) => !p.isRegistered);

            for (const { name, registerButton } of unregistered) {
                await this.subTest(name.textContent, async () => {
                    await expect(registerButton).toBeFingerPressable();
                    await expect(registerButton).toBeHoverable();
                    await expectDiscreteBoundaries(registerButton, name);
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

    class WiderThanPhoneTestCase extends PersonaListTestCase {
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
            const heading = domSearch(this.list, "columns arcana");

            for (const { name, arcana } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).alignedWith(heading);
                });
            }
        }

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

    class iPhoneDLCTestCase extends iPhoneTestCase {
        async test_tag_is_beside_the_name() {
            for (const persona of this.personas) {
                const { name, tag } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(tag, persona);
                    await expect(tag).toBeAdjacentTo(name);
                    await expectDiscreteBoundaries(name, tag);
                });
            }
        }
    }

    class WiderThanPhoneDLCTestCase extends WiderThanPhoneTestCase {
        async test_tag_is_beside_the_name() {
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

    class RegisterPersonaTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const card = domSearch(this.canvasElement, "persona button");
            await userEvent.click(card);

            this.popup = domSearch(this.canvasElement, "register-persona");
            this.title = domSearch(this.popup, "header");
            this.buttons = [...this.popup.querySelectorAll("button")];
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

        async test_button_labels_fit_on_one_line() {
            await expect(this.buttons).toHaveLength(2);

            for (const button of this.buttons) {
                await this.subTest(button.textContent, async () => {
                    await expect(button).not.toBeWrapped();
                });
            }
        }
    }

    class PersonaEntry {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get level() {
            return domSearch(this.element, "level");
        }

        get isRegistered() {
            return this.card.dataset.registered === "true";
        }

        get registerButton() {
            return domSearch(this.element, "button");
        }

        get affinities() {
            return domSearch(this.element, "elemental-affinities");
        }

        get arcana() {
            return domSearch(this.element, "arcana");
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
    play={storyTest(iPhoneDLCTestCase)}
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
