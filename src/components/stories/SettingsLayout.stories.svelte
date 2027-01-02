<script module>
    import { defineMeta } from "@storybook/sveltekit";
    import { expect, waitFor, within } from "storybook/test";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";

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

        async test_panel_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_dlc_has_a_setting() {
            const { game } = page.data;

            await expect(this.panel.dlc).toHaveLength(game.allDLC.length);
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

        async test_switch_is_beside_the_name() {
            for (const { name, toggleSwitch } of this.panel.settings) {
                await this.subTest(name.textContent, async () => {
                    await expect(toggleSwitch).toBeAdjacentTo(name);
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

        async test_top_level_names_share_a_left_edge() {
            await this.expectNameAlignment(this.panel.topLevelSettings);
        }

        async test_names_under_show_all_share_a_left_edge() {
            await this.expectNameAlignment(this.panel.nestedSettings);
        }

        async test_settings_under_show_all_are_indented() {
            const { showAll, nestedSettings } = this.panel;

            await expect(nestedSettings).not.toHaveLength(0);

            for (const { element, name } of nestedSettings) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).not.leftAlignedWith(showAll.element);
                });
            }
        }

        async expectNameAlignment([firstSetting, ...settings]) {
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

        get topLevelSettings() {
            return this.#findSettings("label:not(spoilers label + label)");
        }

        get showAll() {
            return new Setting(domSearch(this.element, "spoilers label"));
        }

        get nestedSettings() {
            return this.#findSettings("spoilers label + label");
        }

        get dlc() {
            return this.#findSettings("dlc label + label");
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
        render: renderHeader,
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
