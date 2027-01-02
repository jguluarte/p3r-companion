<script module>
    import { expect, userEvent } from "storybook/test";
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

        async test_heart_item_is_at_the_right_edge() {
            const { element, heartItem } = this.header;

            await expect(heartItem).rightAlignedWith(element);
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
            this.tabs = domSearch(this.canvasElement, "main > persona > tablist");
            this.stats = domSearch(this.canvasElement, "stats");

            const { card, name, arcana, level, heartItem } = this.header;
            const gear = domSearch(this.canvasElement, ".edit");

            this.beforeEditing = {
                card: card.getBoundingClientRect(),
                name: name.getBoundingClientRect(),
                arcana: arcana.getBoundingClientRect(),
                level: level.getBoundingClientRect(),
                heartItem: heartItem.getBoundingClientRect(),
                gear: gear.getBoundingClientRect(),
                tabs: this.tabs.getBoundingClientRect(),
                stats: this.stats.getBoundingClientRect(),
            };

            await userEvent.click(gear);

            this.save = domSearch(this.canvasElement, ".save");
            this.cancel = domSearch(this.canvasElement, ".cancel");
            this.unregister = domSearch(this.canvasElement, ".unregister");
        }

        get heartItemPlace() {
            return this.beforeEditing.heartItem;
        }

        get unregisterFrame() {
            return domSearch(this.canvasElement, "battle");
        }

        async test_heart_item_moves_only_for_save() {
            const { header, heartItemPlace } = this;

            await expect(header.heartItem).fullyAlignedWith(heartItemPlace);
        }

        async test_nothing_else_moves_when_editing_starts() {
            const { beforeEditing, header, tabs, stats } = this;

            await expect(header.card).fullyAlignedWith(beforeEditing.card);
            await expect(header.name).fullyAlignedWith(beforeEditing.name);
            await expect(header.arcana).fullyAlignedWith(beforeEditing.arcana);
            await expect(tabs).fullyAlignedWith(beforeEditing.tabs);
            await expect(stats).fullyAlignedWith(beforeEditing.stats);
        }

        async test_level_stays_in_place() {
            const { beforeEditing, header } = this;

            await expect(header.level).fullyAlignedWith(beforeEditing.level);
        }

        async test_cancel_takes_the_place_of_the_gear() {
            await expect(this.cancel).fullyAlignedWith(this.beforeEditing.gear);
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_save_and_cancel_can_be_pressed() {
            await expect(this.save).toBeHoverable();
            await expect(this.cancel).toBeHoverable();
        }

        async test_unregister_fits_on_one_line() {
            const { unregister, unregisterFrame } = this;

            await expect(unregister).containedInside(unregisterFrame);
            await expect(unregister).toBeFullyVisible();
            await expect(unregister).not.toBeWrapped();
        }

        async test_unregister_has_its_own_space() {
            const { unregister, save, cancel, tabs, stats } = this;
            const attributes = stats.querySelectorAll("attribute");

            for (const neighbor of [save, cancel, tabs, ...attributes]) {
                await expect(unregister).toBeDiscreteFrom(neighbor);
            }
        }

        async test_card_name_and_profile_have_their_own_space() {
            const { card, name, profile } = this.header;

            await expectDiscreteBoundaries(card, name, ...profile.children);
        }

        async test_heart_item_fits_in_the_header() {
            await expectTextToFit(this.header.heartItem, this.header);
        }
    }

    class NarrowerThanComputerEditingTestCase extends EditingTestCase {
        async test_unregister_can_be_pressed_from_the_tabs_to_the_chevrons() {
            const { right, bottom } = this.unregister.getBoundingClientRect();
            const tabs = this.tabs.getBoundingClientRect();

            const overChevron = right - 1;

            const belowTabs = document.elementFromPoint(
                overChevron,
                tabs.bottom + 1,
            );
            const aboveChevrons = document.elementFromPoint(
                overChevron,
                bottom - 1,
            );

            await expect(belowTabs).toBe(this.unregister);
            await expect(aboveChevrons).toBe(this.unregister);
        }

        async test_save_is_left_of_cancel() {
            await expect(this.cancel).toBeAdjacentTo(this.save);
            await expect(this.cancel).toBeRightOf(this.save);
        }

        async test_unregister_is_at_the_end_of_the_stats_title() {
            const title = domSearch(this.stats, "title");

            await expect(this.unregister).toBeAdjacentTo(title);
            await expect(this.unregister).rightAlignedWith(title);
        }
    }

    class iPhoneEditingTestCase extends NarrowerThanComputerEditingTestCase {
        async test_level_stays_in_place() {
            const { element, level, heartItem } = this.header;

            await expect(level).leftAlignedWith(element);
            await expect(level).toShareBaselineWith(heartItem);
        }
    }

    class iPadEditingTestCase extends NarrowerThanComputerEditingTestCase {
        async test_gear_and_cancel_are_at_the_right_edge() {
            const { beforeEditing, cancel, tabs } = this;

            await expect(beforeEditing.gear.right).toBeCloseTo(
                beforeEditing.tabs.right,
            );
            await expect(cancel).rightAlignedWith(tabs);
        }
    }

    class iPadPushedHeartItemTestCase extends iPadEditingTestCase {
        get heartItemPlace() {
            const { gear, heartItem } = this.beforeEditing;
            const { left, top, width, height } = heartItem;
            const save = this.save.getBoundingClientRect();
            const saveWidth = gear.left - save.left;

            return new DOMRect(left - saveWidth, top, width, height);
        }
    }

    class ComputerEditingTestCase extends EditingTestCase {
        get unregisterFrame() {
            return domSearch(this.canvasElement, "identity");
        }

        async test_unregister_can_be_pressed_by_a_finger() {
            const { left, right, top, bottom } =
                this.unregister.getBoundingClientRect();

            const x = (left + right) / 2;
            const y = (top + bottom) / 2;

            for (const reach of [-20, 20]) {
                const pressed = document.elementFromPoint(x, y + reach);

                await expect(pressed).toBe(this.unregister);
            }
        }

        async test_unregister_is_across_from_the_version() {
            const version = domSearch(this.canvasElement, "version > name");

            await expect(this.unregister).toShareBaselineWith(version);
            await expect(this.unregister).rightAlignedWith(this.stats);
        }

        async test_save_is_lined_up_above_cancel() {
            await expect(this.cancel).toBeBelow(this.save);
            await expect(this.cancel).alignedWith(this.save);
        }

        async test_version_is_right_of_cancel() {
            const version = domSearch(this.canvasElement, "version > name");

            await expect(version).toBeAdjacentTo(this.cancel);
            await expect(version).toBeRightOf(this.cancel);
        }
    }

    class ComputerRegisteredTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "identity > header");

            this.header = new Header(element);
        }

        async test_biggest_gap_is_above_the_version() {
            const { name, arcana, level, heartItem } = this.header;
            const version = domSearch(this.canvasElement, "version");
            const gear = domSearch(this.canvasElement, ".edit");
            const stats = domSearch(this.canvasElement, "stats");

            const versionGap = measureGap(heartItem, version);

            await expect(measureGap(name, arcana)).toBeLessThan(versionGap);
            await expect(measureGap(arcana, level)).toBeLessThan(versionGap);
            await expect(measureGap(level, heartItem)).toBeLessThan(versionGap);
            await expect(measureGap(gear, stats)).toBeLessThan(versionGap);
        }
    }

    function measureGap(upper, lower) {
        const { bottom } = upper.getBoundingClientRect();
        const { top } = lower.getBoundingClientRect();

        return top - bottom;
    }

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
    name="computer, registered"
    tags={["computer"]}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(ComputerRegisteredTestCase)}
/>

<Story
    name="iPhone, editing"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(iPhoneEditingTestCase)}
/>

<Story
    name="iPad, editing"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={{ save: buildSave(fixture.jackFrost) }}
    play={storyTest(iPadPushedHeartItemTestCase)}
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
    play={storyTest(iPhoneEditingTestCase)}
/>

<Story
    name="iPad, editing the longest name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestName.name }}
    parameters={{ save: buildSave(longestName) }}
    play={storyTest(iPadEditingTestCase)}
/>
