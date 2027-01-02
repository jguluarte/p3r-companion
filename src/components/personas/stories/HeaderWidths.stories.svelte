<script module>
    import { expect, userEvent } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { Persona } from "@js/persona/persona.js";
    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";
    import { measureGap } from "@components/stories/layout-matchers.js";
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
        renderPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";
    import { RegisterPersonaTestCase } from "./register-persona-test-case.js";

    const heartItemLength = ({ heartItem = "" }) => heartItem.length;
    const arcanaHeartItemLength = ({ arcana, heartItem = "" }) =>
        arcana.length + heartItem.length;

    const personas = Persona.everyFromYAML(personasYaml);
    const longestName = findLongest(personas, { by: nameLength });
    const longestWord = findLongest(personas, { by: wordLength });
    const longestHeartItem = findLongest(personas, { by: heartItemLength });
    const longestArcanaHeartItem = findLongest(personas, {
        by: arcanaHeartItemLength,
    });

    class HeaderTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "identity > header");

            this.header = new Header(element);
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_card_is_one_line_tall() {
            const { card, name } = this.header;

            await expect(card).toHaveSameHeightAs(name);
        }

        async test_card_is_beside_the_name() {
            const { card, name } = this.header;

            await expect(card).toBeAdjacentTo(name);
        }

        async test_register_button_is_finger_pressable() {
            const { card, name, registerButton } = this.header;

            await expect(registerButton).toBeFingerPressable();
            await expect(registerButton).toBeHoverable();
            await expect(card).containedInside(registerButton);
            await expectDiscreteBoundaries(registerButton, name);
        }

        async test_name_fits_in_the_header() {
            await expectTextToFit(this.header.name, this.header);
        }

        async test_profile_fits_in_the_header() {
            for (const text of this.header.profile.children) {
                await this.subTest(text.localName, async () => {
                    await expectTextToFit(text, this.header);
                });
            }
        }

        async test_card_name_and_profile_have_their_own_space() {
            const { card, name, profile } = this.header;

            await expectDiscreteBoundaries(card, name, ...profile.children);
        }

        async test_arcana_and_level_fit_on_one_line() {
            const { arcana, level } = this.header;

            await expect(arcana).not.toBeWrapped();
            await expect(level).not.toBeWrapped();
        }
    }

    class NarrowerThanComputerTestCase extends HeaderTestCase {
        async setupClass() {
            await super.setupClass();

            this.persona = domSearch(this.canvasElement, "main > persona");
            this.tabs = domSearch(this.persona, "tablist");
        }

        async test_tabs_are_below_the_header() {
            await expect(this.tabs).toBeBelow(this.header.element);
        }

        async test_tabs_are_as_wide_as_the_page() {
            const { lastElementChild: fusionTab } = this.tabs;

            await expect(this.tabs).alignedWith(this.persona);
            await expect(fusionTab).rightAlignedWith(this.tabs);
        }
    }

    class iPhoneTestCase extends NarrowerThanComputerTestCase {
        async test_profile_is_below_the_name() {
            const { name, profile } = this.header;

            await expect(profile).toBeBelow(name);
        }

        async test_arcana_is_at_the_left_edge() {
            const { element, arcana } = this.header;

            await expect(arcana).leftAlignedWith(element);
        }

        async test_level_is_below_the_arcana() {
            const { arcana, level } = this.header;

            await expect(level).toBeBelow(arcana);
        }

        async test_level_is_at_the_left_edge() {
            const { element, level } = this.header;

            await expect(level).leftAlignedWith(element);
        }
    }

    class iPhoneHeartItemTestCase extends iPhoneTestCase {
        async test_heart_item_fits_on_one_line() {
            await expect(this.header.heartItem).not.toBeWrapped();
        }

        async test_heart_item_is_beside_the_level() {
            const { level, heartItem } = this.header;

            await expect(heartItem).toBeAdjacentTo(level);
        }

        async test_heart_item_is_at_the_right_edge() {
            const { element, heartItem } = this.header;

            await expect(heartItem).rightAlignedWith(element);
        }
    }

    class iPadTestCase extends NarrowerThanComputerTestCase {
        async test_profile_is_beside_the_name() {
            const { name, profile } = this.header;

            await expect(profile).toBeAdjacentTo(name);
        }

        async test_profile_is_on_the_baseline_of_the_name() {
            const { name, profile } = this.header;

            await expect(profile).toShareBaselineWith(name);
        }

        async test_profile_fits_on_one_line() {
            await expect(this.header.profile).not.toBeWrapped();
        }
    }

    // FIXME: on the wide card the longest heart item takes two lines. Expect it
    // to fit on one once it does.
    class ComputerTestCase extends HeaderTestCase {
        async test_arcana_is_below_the_name() {
            const { element, name, arcana } = this.header;

            await expect(arcana).toBeBelow(name);
            await expect(arcana).leftAlignedWith(element);
        }

        async test_level_is_below_the_arcana() {
            const { arcana, level } = this.header;

            await expect(level).toBeBelow(arcana);
        }

        async test_heart_item_is_below_the_level() {
            const { level, heartItem } = this.header;

            await expect(heartItem).toBeBelow(level);
        }
    }

    class ComputerWrappedNameTestCase extends ComputerTestCase {
        async test_card_is_one_line_tall() {
            const { card, name } = this.header;

            await expect(name).toBeWrapped();
            await expect(card).not.toHaveSameHeightAs(name);
        }
    }

    class EditingTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "identity > header");

            this.header = new Header(element);
            this.stats = domSearch(this.canvasElement, "stats");

            const { card, name, arcana, level, heartItem } = this.header;
            const gear = domSearch(this.canvasElement, ".edit");

            this.beforeEditing = {
                card: card.getBoundingClientRect(),
                name: name.getBoundingClientRect(),
                arcana: arcana.getBoundingClientRect(),
                level: level.getBoundingClientRect(),
                heartItem: heartItem.getBoundingClientRect(),
                stats: this.stats.getBoundingClientRect(),
                gear: gear.getBoundingClientRect(),
            };

            await userEvent.click(gear);

            this.save = domSearch(this.canvasElement, ".save");
            this.cancel = domSearch(this.canvasElement, ".cancel");
        }

        async test_nothing_moves_when_editing_starts() {
            const { beforeEditing, header, stats } = this;

            await expect(header.card).toBeAt(beforeEditing.card);
            await expect(header.name).toBeAt(beforeEditing.name);
            await expect(header.arcana).toBeAt(beforeEditing.arcana);
            await expect(header.level).toBeAt(beforeEditing.level);
            await expect(header.heartItem).toBeAt(beforeEditing.heartItem);
            await expect(stats).toBeAt(beforeEditing.stats);
        }

        async test_save_takes_the_place_of_the_gear() {
            await expect(this.save).toBeAt(this.beforeEditing.gear);
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_cancel_is_beside_save() {
            await expect(this.cancel).toBeAdjacentTo(this.save);
        }

        async test_save_and_cancel_can_be_pressed() {
            await expect(this.save).toBeHoverable();
            await expect(this.cancel).toBeHoverable();
        }

        async test_card_name_and_profile_have_their_own_space() {
            const { card, name, profile } = this.header;

            await expectDiscreteBoundaries(card, name, ...profile.children);
        }

        async test_heart_item_fits_in_the_header() {
            await expectTextToFit(this.header.heartItem, this.header);
        }
    }

    class ComputerEditingTestCase extends EditingTestCase {
        async test_version_is_above_save() {
            const version = domSearch(this.canvasElement, "version > name");

            await expect(this.save).toBeBelow(version);
            await expect(this.save).leftAlignedWith(version);
        }
    }

    class SpacingTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "identity > header");

            this.header = new Header(element);
            this.version = domSearch(this.canvasElement, "version > name");
            this.controls = domSearch(this.canvasElement, "controls");
            this.stats = domSearch(this.canvasElement, "stats");
        }

        async test_level_and_heart_item_are_closer_to_the_arcana() {
            const { arcana, level, heartItem } = this.header;

            await expect(level).toBeCloserTo(arcana, {
                than: measureGap(level, this.controls),
            });
            await expect(heartItem).toBeCloserTo(arcana, {
                than: measureGap(heartItem, this.controls),
            });
        }

        async test_controls_are_closer_to_the_stats() {
            const { heartItem } = this.header;

            await expect(this.controls).toBeCloserTo(this.stats, {
                than: measureGap(this.controls, heartItem),
            });
        }

        async test_biggest_gap_is_between_the_heart_item_and_the_version() {
            const { name, arcana, level, heartItem } = this.header;
            const { version, controls, stats } = this;

            const biggestGap = { than: measureGap(heartItem, version) };

            await expect(arcana).toBeCloserTo(name, biggestGap);
            await expect(level).toBeCloserTo(arcana, biggestGap);
            await expect(heartItem).toBeCloserTo(level, biggestGap);
            await expect(controls).toBeCloserTo(version, biggestGap);
            await expect(stats).toBeCloserTo(controls, biggestGap);
        }
    }

    class EditingSpacingTestCase extends SpacingTestCase {
        async setupClass() {
            await super.setupClass();

            await userEvent.click(domSearch(this.controls, ".edit"));
        }
    }

    const { ipad11p } = INITIAL_VIEWPORTS;
    const { width: height, height: width } = ipad11p.styles;

    const iPadLandscape = {
        options: { iPadLandscape: { ...ipad11p, styles: { width, height } } },
    };

    const buildSave = (persona) => ({ persona: [persona.name] });

    class Header {
        constructor(element) {
            this.element = element;
        }

        get card() {
            return domSearch(this.element, "nameplate > compendium-card");
        }

        get registerButton() {
            return domSearch(this.card, "button");
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get profile() {
            return domSearch(this.element, "profile");
        }

        get arcana() {
            return domSearch(this.element, "arcana");
        }

        get level() {
            return domSearch(this.element, "level");
        }

        get heartItem() {
            return domSearch(this.element, "heart-item");
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/header/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        args: { name: fixture.jackFrost.name },
        decorators: [defaultViewport],
        ...defaultView({ page: personaPage }),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(iPhoneHeartItemTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(ComputerTestCase)}
/>

<Story
    name="iPhone, without a heart item"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: fixture.nekomata.name }}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPhone, registering the longest name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestName.name }}
    play={storyTest(RegisterPersonaTestCase)}
/>

<Story
    name="iPhone, the longest name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestName.name }}
    play={storyTest(iPhoneHeartItemTestCase)}
/>

<Story
    name="iPad, the longest name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestName.name }}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer, the longest name"
    tags={["!dev", "computer"]}
    args={{ name: longestName.name }}
    play={storyTest(ComputerWrappedNameTestCase)}
/>

<Story
    name="iPhone, the longest heart item"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestHeartItem.name }}
    play={storyTest(iPhoneHeartItemTestCase)}
/>

<Story
    name="iPad, the longest Arcana and heart item"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestArcanaHeartItem.name }}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer, the longest heart item"
    tags={["!dev", "computer"]}
    args={{ name: longestHeartItem.name }}
    play={storyTest(ComputerTestCase)}
/>

<Story
    name="iPhone, the longest word"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestWord.name }}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad landscape, registered"
    tags={["computer"]}
    globals={viewportFor("iPadLandscape")}
    parameters={{ save: buildSave(fixture.jackFrost), viewport: iPadLandscape }}
    play={storyTest(SpacingTestCase)}
/>

<Story
    name="computer, registered"
    tags={["computer"]}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(SpacingTestCase)}
/>

<Story
    name="iPad landscape, spacing while editing"
    tags={["!dev", "computer"]}
    globals={viewportFor("iPadLandscape")}
    parameters={{ save: buildSave(fixture.jackFrost), viewport: iPadLandscape }}
    play={storyTest(EditingSpacingTestCase)}
/>

<Story
    name="computer, spacing while editing"
    tags={["!dev", "computer"]}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(EditingSpacingTestCase)}
/>

<Story
    name="iPhone, editing"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(EditingTestCase)}
/>

<Story
    name="iPad, editing"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(EditingTestCase)}
/>

<Story
    name="computer, editing"
    tags={["computer"]}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(ComputerEditingTestCase)}
/>

<Story
    name="iPhone, editing with the longest heart item"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestHeartItem.name }}
    parameters={{ save: buildSave(longestHeartItem) }}
    play={storyTest(EditingTestCase)}
/>

<Story
    name="iPad, editing the longest name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestName.name }}
    parameters={{ save: buildSave(longestName) }}
    play={storyTest(EditingTestCase)}
/>
