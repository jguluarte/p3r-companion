<script module>
    import { expect } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/sveltekit";

    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { prepareGame } from "./game.js";
    import { renderHeader, openSettings } from "./Settings.stories.svelte";
    import { TestCase, domSearch, storyTest, viewportFor } from "./test-case.js";

    class SettingsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const settings = domSearch(this.canvasElement, "settings");

            this.level = domSearch(settings, "player-level input");
            this.switches = settings.querySelectorAll('[role="switch"]');
        }

        async test_level_field_ends_where_the_switches_do() {
            for (const toggle of this.switches) {
                await expect(this.level).drawnRightAlignedWith(toggle);
            }
        }

        async test_level_field_is_finger_pressable() {
            await expect(this.level).toBeFingerPressable();
        }
    }

    const { Story } = defineMeta({
        title: "settings/widths",
        tags: ["!test"],
        component: Header,
        render: renderHeader,
        beforeEach: prepareGame({ schedule: april21.activities }),
        args: { showActiveSchedule() {} },
        parameters: { viewport: { options: INITIAL_VIEWPORTS } },
    });

    async function showSettings(story) {
        openSettings(story);
        await storyTest(SettingsTestCase)(story);
    }
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={{ save: { player_level: 99 } }}
    play={showSettings}
/>
