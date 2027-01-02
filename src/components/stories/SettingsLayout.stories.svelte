<script module>
    import { defineMeta } from "@storybook/sveltekit";
    import { expect, waitFor, within } from "storybook/test";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { prepareGame } from "./game.js";
    import { openSettings, renderHeader } from "./Settings.stories.svelte";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "./test-case.js";

    class SettingsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "settings");
            this.panel = new SettingsPanel(element);

            openSettings({ canvas: within(this.canvasElement) });
            await waitFor(() => expect(element).toBeVisible());
        }

        async test_every_dlc_has_a_setting() {
            const { game } = page.data;
            const [, ...dlc] = this.panel.dlc;

            await expect(dlc).toHaveLength(game.allDLC.length);
        }

        async test_name_and_switch_fit_in_their_setting() {
            for (const setting of this.panel.settings) {
                const { element, name, toggleSwitch } = setting;

                await this.subTest(name.textContent, async () => {
                    this.panel.scrollTo(setting);

                    await expectTextToFit(name, setting);
                    await expect(toggleSwitch).containedInside(element);
                    await expect(toggleSwitch).toBeFullyVisible();
                });
            }
        }

        async test_name_and_switch_have_their_own_space() {
            for (const { name, toggleSwitch } of this.panel.settings) {
                await this.subTest(name.textContent, async () => {
                    await expectDiscreteBoundaries(name, toggleSwitch);
                });
            }
        }

        async test_switches_share_a_right_edge() {
            const [firstSetting, ...settings] = this.panel.settings;

            for (const { name, toggleSwitch } of settings) {
                await this.subTest(name.textContent, async () => {
                    await expect(toggleSwitch).rightAlignedWith(
                        firstSetting.toggleSwitch,
                    );
                });
            }
        }

        async test_dlc_names_share_a_left_edge() {
            await this.expectNamesToLineUp(this.panel.dlc);
        }

        async test_names_under_show_all_share_a_left_edge() {
            const [, ...spoilers] = this.panel.spoilers;

            await this.expectNamesToLineUp(spoilers);
        }

        async test_show_dlc_personas_lines_up_with_show_all() {
            const [showAll] = this.panel.spoilers;

            await this.expectNamesToLineUp([showAll, this.panel.dlcPersonas]);
        }

        async expectNamesToLineUp([firstSetting, ...settings]) {
            for (const { name } of settings) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).leftAlignedWith(firstSetting.name);
                });
            }
        }
    }

    class SettingsPanel {
        constructor(element) {
            this.element = element;
        }

        get settings() {
            return this.#findSettings("label");
        }

        get spoilers() {
            return this.#findSettings("spoilers > label");
        }

        get dlcPersonas() {
            return new Setting(domSearch(this.element, "dlc-personas label"));
        }

        get dlc() {
            return this.#findSettings("dlc label");
        }

        scrollTo({ element }) {
            const contents = domSearch(this.element, "contents");

            contents.scrollTop = element.offsetTop - contents.offsetTop;
        }

        #findSettings(selector) {
            const elements = [...this.element.querySelectorAll(selector)];

            return elements.map((element) => new Setting(element));
        }
    }

    class Setting {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get toggleSwitch() {
            return domSearch(this.element, '[role="switch"]');
        }
    }

    const { Story } = defineMeta({
        title: "settings/layout",
        tags: ["!test"],
        component: Header,
        render: renderHeader,
        beforeEach: prepareGame({ schedule: april21.activities }),
        args: { showActiveSchedule() {} },
        decorators: [defaultViewport],
        ...defaultView(),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(SettingsTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(SettingsTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(SettingsTestCase)}
/>
