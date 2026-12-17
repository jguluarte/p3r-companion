<script>
    import { getContext } from "svelte";

    import { Game } from "@js/game.svelte.js";
    import { Hold } from "@js/schedule/hold.svelte.js";

    import ShowDone from "@components/ShowDone.svelte";
    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();

    const game = getContext(Game);
    const hold = getContext(Hold);

    let isOpen = $state(false);

    const isCheckedOff = (persona) => {
        return game.isPersonaCheckedOff(schedule, persona);
    };

    const isFolded = (persona) => {
        return hold.shown.isPersonaCheckedOff(schedule, persona);
    };

    const folded = $derived(schedule.personas.filter(isFolded).length);
    const isShown = (persona) => isOpen || !isFolded(persona);

    function toggle(persona, checked) {
        const change = checked ? game.uncheckPersona : hold.checkOffPersona;

        change(schedule, persona);
    }
</script>

<Entry {schedule}>
    <tag>{schedule.kind}</tag>
    {schedule.text}

    {#snippet below()}
        {#if !hold.shown.isCheckedOff(schedule)}
            <personas>
                {#each schedule.personas.filter(isShown) as persona (persona)}
                    {@const checked = isCheckedOff(persona)}
                    {@const onchange = () => toggle(persona, checked)}

                    <label style:--arcana-color={persona.arcana.color}>
                        <input type="checkbox" {checked} {onchange} />

                        <text>
                            <name>{persona.name}</name>
                            <small>Lv {persona.level}</small>
                        </text>
                    </label>
                {/each}

                <ShowDone count={folded} noun="Persona" bind:isOpen />
            </personas>
        {/if}
    {/snippet}
</Entry>
