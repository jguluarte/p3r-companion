<script module>
    import { expect } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { domSearch } from "@components/stories/layout-test.js";
    import {
        TestCase,
        storyTest,
        viewportFor,
    } from "@components/stories/test-case.js";
    import {
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/layout-matchers.js";

    import {
        arcana as everyArcana,
        allMaxed,
        renderPage,
        socialPage,
        prepareBonds,
    } from "./SocialPage.stories.svelte";

    class SocialBondListTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.list = domSearch(this.canvasElement, "social-bond-list");

            const elements = [...this.list.querySelectorAll("social-bond")];
            this.socialBonds = elements.map(
                (element) => new SocialBondCard(element),
            );
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_arcana_has_a_card() {
            await expect(this.socialBonds).toHaveLength(everyArcana.length);
        }

        async test_cards_fit_in_the_list() {
            for (const { element, arcana } of this.socialBonds) {
                await this.subTest(arcana.textContent, async () => {
                    await expect(element).toFitInside(this.list);
                });
            }
        }

        async test_cards_are_the_same_height() {
            const [firstCard] = this.socialBonds;

            for (const { element, arcana } of this.socialBonds) {
                await this.subTest(arcana.textContent, async () => {
                    await expect(element).toBeAsTallAs(firstCard.element);
                });
            }
        }

        async test_text_fits_in_its_card() {
            for (const socialBond of this.socialBonds) {
                const { arcana, character, rank } = socialBond;

                await this.subTest(arcana.textContent, async () => {
                    await expectTextToFit(arcana, socialBond);
                    await expectTextToFit(character, socialBond);
                    await expectTextToFit(rank, socialBond);
                });
            }
        }

        async test_rewards_fit_in_their_cards() {
            for (const socialBond of this.socialBonds) {
                const { arcana, reward } = socialBond;

                await this.subTest(arcana.textContent, async () => {
                    for (const text of reward.children) {
                        await expectTextToFit(text, socialBond);
                    }
                });
            }
        }

        async test_text_and_indexes_have_their_own_space() {
            for (const socialBond of this.socialBonds) {
                const { topIndex, bottomIndex } = socialBond;
                const { arcana, character, rank, reward } = socialBond;

                await this.subTest(arcana.textContent, async () => {
                    await expectDiscreteBoundaries(
                        topIndex,
                        bottomIndex,
                        arcana,
                        character,
                        rank,
                        ...reward.children,
                    );
                });
            }
        }

        async test_character_rank_and_reward_are_below_the_arcana() {
            for (const socialBond of this.socialBonds) {
                const { arcana, character, rank, reward } = socialBond;

                await this.subTest(arcana.textContent, async () => {
                    await expect(character).toBeBelow(arcana);
                    await expect(rank).toBeBelow(character);
                    await expect(reward).toBeBelow(rank);
                });
            }
        }

        async test_arcana_character_and_rank_are_centered() {
            for (const socialBond of this.socialBonds) {
                const { element, arcana, character, rank } = socialBond;

                await this.subTest(arcana.textContent, async () => {
                    await expect(arcana).toBeCenteredIn(element);
                    await expect(character).toBeCenteredIn(element);
                    await expect(rank).toBeCenteredIn(element);
                });
            }
        }
    }

    class SocialBondCard {
        constructor(element) {
            this.element = element;
        }

        get arcana() {
            return domSearch(this.element, "arcana");
        }

        get character() {
            return domSearch(this.element, "character");
        }

        get rank() {
            return domSearch(this.element, "rank");
        }

        get reward() {
            return domSearch(this.element, "reward");
        }

        get topIndex() {
            return domSearch(this.element, "index:first-child");
        }

        get bottomIndex() {
            return domSearch(this.element, "index:last-child");
        }
    }

    const { Story } = defineMeta({
        title: "socialBonds/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: prepareBonds,
        parameters: {
            ...allMaxed,
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: socialPage } },
        },
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(SocialBondListTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(SocialBondListTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(SocialBondListTestCase)}
/>
