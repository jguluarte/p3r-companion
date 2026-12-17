<script>
    import { ELEMENTS } from "@js/element/element.js";
    import { AFFINITIES } from "@js/persona/persona.js";

    let { persona } = $props();

    const describe = (affinity) => {
        return affinity === "normal" ? "—" : AFFINITIES[affinity].name;
    };
</script>

<affinity-strip>
    <h3>Affinities</h3>

    <dl>
        {#each Object.entries(ELEMENTS) as [element, { name }] (element)}
            {@const affinity = persona.affinityTo(element)}

            <div class={affinity}>
                <dt>{name}</dt>
                <dd>{describe(affinity)}</dd>
            </div>
        {/each}
    </dl>
</affinity-strip>
