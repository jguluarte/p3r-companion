<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { AFFINITY, ELEMENT } from "@constants";

    import Element from "../Element.svelte";

    import "./Stamps.scss";

    const { Story } = defineMeta({
        title: "Personas/Stamps",
        component: Element,
    });

    // Every picture in src/stamps, with the affinity it says. The page draws
    // the ones that aren't candidates.
    // prettier-ignore
    const STAMPS = [
        { affinity: AFFINITY.weak,   picture: "torn-x",  isCandidate: false },
        { affinity: AFFINITY.resist, picture: "bricks",  isCandidate: false },
        { affinity: AFFINITY.null,   picture: "shield",  isCandidate: false },

        { affinity: AFFINITY.repel,  picture: "sword",   isCandidate: false },
        { affinity: AFFINITY.repel,  picture: "u-turn",  isCandidate: true },
        { affinity: AFFINITY.repel,  picture: "rebound", isCandidate: true },

        { affinity: AFFINITY.drain,  picture: "plus",    isCandidate: false },
        { affinity: AFFINITY.drain,  picture: "heart",   isCandidate: true },
        { affinity: AFFINITY.drain,  picture: "droplet", isCandidate: true },
    ];

    // The sizes the page draws a stamp at, and where it draws each
    const SIZES = [
        { px: 16, place: "list" },
        { px: 24, place: "detail, phone on its side" },
        { px: 40, place: "detail" },
    ];

    // The two palest element colours and the darkest
    const SAMPLE_ELEMENTS = [ELEMENT.light, ELEMENT.elec, ELEMENT.dark];

    function caption(stamp) {
        const use = stamp.isCandidate ? "candidate" : "in use";

        return `${stamp.affinity}: ${stamp.picture}, ${use}`;
    }
</script>

<Story name="Stamp candidates" asChild>
    <main>
        <stamp-sizes>
            <columns>
                <heading>Stamp</heading>

                {#each SIZES as size (size.px)}
                    <heading>{size.px} px, {size.place}</heading>
                {/each}
            </columns>

            {#each STAMPS as stamp (stamp.picture)}
                <stamp data-picture={stamp.picture}>
                    <header>{caption(stamp)}</header>

                    {#each SIZES as size (size.px)}
                        <elemental-affinities data-px={size.px}>
                            {#each SAMPLE_ELEMENTS as element (element)}
                                <Element {element} affinity={stamp.affinity} />
                            {/each}
                        </elemental-affinities>
                    {/each}
                </stamp>
            {/each}
        </stamp-sizes>

        <!-- the Persona detail's own container, so each cell is the size
             it is in place -->
        <persona>
            {#each STAMPS as stamp (stamp.picture)}
                <affinities data-picture={stamp.picture}>
                    <title>{caption(stamp)}</title>

                    <elemental-affinities>
                        {#each Object.values(ELEMENT) as element (element)}
                            <Element {element} affinity={stamp.affinity} />
                        {/each}
                    </elemental-affinities>
                </affinities>
            {/each}
        </persona>
    </main>
</Story>
