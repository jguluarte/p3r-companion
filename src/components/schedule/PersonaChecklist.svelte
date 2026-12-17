<script>
    import { getContext } from "svelte";

    import { Game } from "@js/game.svelte.js";

    import ShowDone from "@components/ShowDone.svelte";
    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();

    const game = getContext(Game);

    let isOpen = $state(false);

    const isCheckedOff = (persona) => {
        return game.isPersonaCheckedOff(schedule, persona);
    };

    const checkedOff = $derived(schedule.personas.filter(isCheckedOff).length);
    const isShown = (persona) => isOpen || !isCheckedOff(persona);

    function toggle(persona, checked) {
        const change = checked ? game.uncheckPersona : game.checkOffPersona;

        change(schedule, persona);
    }
</script>

<Entry {schedule}>
    <tag>{schedule.kind}</tag>
    {schedule.text}

    {#snippet below()}
        {#if !game.isCheckedOff(schedule)}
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

                <ShowDone count={checkedOff} noun="Persona" bind:isOpen />
            </personas>
        {/if}
    {/snippet}
</Entry>
