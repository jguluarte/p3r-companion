<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, ELEMENT } from "@constants";

    import Element from "../Element.svelte";

    import "./Stamps.scss";

    const { Story } = defineMeta({
        title: "Personas/Stamps",
        component: Element,
        ...defaultView(),
    });

    const hasStamp = (affinity) => affinity !== AFFINITY.normal;
    const STAMPED = Object.values(AFFINITY).filter(hasStamp);

    // src/stamps/original keeps each stamp as it was before it was refined
    const DRAWINGS = [
        { from: "original", heading: "Original" },
        { from: "refined", heading: "Refined" },
    ];

    // where the page draws a stamp at each size
    const SIZES = ["list", "page", "enlarged"];

    // the physical elements' auburn, then the palest and the darkest color
    const SAMPLE_ELEMENTS = [ELEMENT.slash, ELEMENT.light, ELEMENT.dark];
</script>

<Story name="Original beside refined" asChild>
    <main>
        <stamp-comparison>
            <note>
                Each stamp at the list's size, at a Persona's page's size,
                and enlarged.
            </note>

            {#each STAMPED as affinity (affinity)}
                <stamp>
                    <header>{affinity}</header>

                    {#each DRAWINGS as drawing (drawing.from)}
                        <drawing data-from={drawing.from}>
                            <heading>{drawing.heading}</heading>

                            {#each SIZES as size (size)}
                                <samples data-size={size}>
                                    {#each SAMPLE_ELEMENTS as element (element)}
                                        <Element {element} {affinity} />
                                    {/each}
                                </samples>
                            {/each}
                        </drawing>
                    {/each}
                </stamp>
            {/each}
        </stamp-comparison>
    </main>
</Story>
