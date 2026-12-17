<script>
    import { getContext } from "svelte";

    import { Game } from "@js/game.svelte.js";

    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();

    const game = getContext(Game);

    function toggle(persona, checked) {
        const change = checked ? game.uncheckPersona : game.checkOffPersona;

        change(schedule, persona);
    }
</script>

<Entry {schedule}>
    <tag>{schedule.kind}</tag>
    {schedule.text}

    {#snippet below()}
        <personas>
            {#each schedule.personas as persona}
                {@const checked = game.isPersonaCheckedOff(schedule, persona)}
                {@const onchange = () => toggle(persona, checked)}

                <label style:--arcana-color={persona.arcana.color}>
                    <input type="checkbox" {checked} {onchange} />

                    <text>
                        <name>{persona.name}</name>
                        <small>Lv {persona.level}</small>
                    </text>
                </label>
            {/each}
        </personas>
    {/snippet}
</Entry>
