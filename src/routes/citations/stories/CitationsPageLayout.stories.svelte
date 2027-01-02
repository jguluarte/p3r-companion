<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, defaultViewport } from "@viewport";

    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";

    import { load } from "../+page.js";
    import { renderPage, citationsPage } from "./CitationsPage.stories.svelte";

    class CitationsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const element = domSearch(this.canvasElement, "citations");
            this.list = new CitationList(element);
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_citation_is_listed() {
            const { citations } = load();

            await expect(this.list.citations).toHaveLength(citations.length);
        }

        async test_name_and_links_fit_in_their_citation() {
            for (const citation of this.list.citations) {
                const { name, links } = citation;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(name, citation);

                    for (const link of links) {
                        await expectTextToFit(link, citation);
                    }
                });
            }
        }

        async test_name_and_links_have_their_own_space() {
            for (const { name, links } of this.list.citations) {
                await this.subTest(name.textContent, async () => {
                    await expectDiscreteBoundaries(name, ...links);
                });
            }
        }

        async test_links_are_below_the_name() {
            for (const { name, links } of this.list.citations) {
                await this.subTest(name.textContent, async () => {
                    for (const link of links) {
                        await expect(link).toBeBelow(name);
                    }
                });
            }
        }

        async test_names_share_a_left_edge() {
            const [firstCitation, ...citations] = this.list.citations;

            for (const { name } of citations) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).leftAlignedWith(firstCitation.name);
                });
            }
        }

        async test_first_link_shares_a_left_edge_with_the_name() {
            for (const { name, links } of this.list.citations) {
                const [firstLink] = links;

                await this.subTest(name.textContent, async () => {
                    await expect(firstLink).leftAlignedWith(name);
                });
            }
        }
    }

    class CitationList {
        constructor(element) {
            this.element = element;
        }

        get citations() {
            const elements = [...this.element.querySelectorAll("citation")];

            return elements.map((element) => new Citation(element));
        }
    }

    class Citation {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get links() {
            return [...this.element.querySelectorAll("a")];
        }
    }

    const { Story } = defineMeta({
        title: "settings/citations/layout",
        tags: ["!test"],
        render: renderPage,
        decorators: [defaultViewport],
        ...defaultView({ page: citationsPage }),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(CitationsTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(CitationsTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(CitationsTestCase)}
/>
