<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";

    import { MAX_LEVEL, MAX_STAT } from "@constants";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import { acronym } from "./Stats.svelte";
    import NumberField from "./NumberField.svelte";

    let { persona, copy, title, onsave, onclose } = $props();

    const id = $props.id();

    const { game, skills } = page.data;

    let dialog, tray;

    const close = () => dialog.close();

    function save() {
        onsave();
        close();
    }

    const filter = new NameFilter();

    const isUnknown = (skill) => !copy.knows(skill.name);
    const matchesSearch = (skill) => filter.matchesAny(skill);

    const offered = $derived(
        persona.moveset.learnedBy(copy.level).map((name) => skills.get(name)),
    );
    const found = $derived(game.skills.filter(matchesSearch));

    const addable = $derived(
        (filter.text ? found : offered).filter(isUnknown),
    );

    function add(skill) {
        copy.learn(skill.name);
        filter.text = "";
    }

    // showModal focuses the level's field, which brings up a phone's keyboard
    onMount(() => {
        dialog.showModal();
        tray.focus();
    });
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay></overlay>

    <copy-editor bind:this={tray} tabindex="-1">
        <heading>
            <header {id}>{persona.name}</header>
            <title>{title}</title>
        </heading>

        <contents>
            <level>
                <title>Level</title>

                <NumberField
                    label="level"
                    min={persona.level}
                    max={MAX_LEVEL}
                    bind:value={copy.level}
                />
            </level>

            <stats>
                <title>Stats</title>

                {#each copy.stats.keys() as stat (stat)}
                    <attribute>
                        <acronym>{acronym(stat)}</acronym>

                        <NumberField
                            label={stat}
                            min={persona.stats.get(stat)}
                            max={MAX_STAT}
                            bind:value={
                                () => copy.stats.get(stat),
                                (value) => copy.stats.set(stat, value)
                            }
                        />
                    </attribute>
                {/each}
            </stats>

            <moves>
                <title>Moves</title>
                <count>{copy.moves.length} of {PersonaCopy.maxMoves}</count>

                {#if copy.canLearnMore}
                    <search-field>
                        <input
                            type="search"
                            placeholder="Add a move"
                            aria-label="Add a move"
                            bind:value={filter.text}
                        />
                    </search-field>

                    {#each addable as skill (skill.name)}
                        {const level = $derived(persona.levelFor(skill.name))}

                        <button
                            aria-label="Add {skill.name}"
                            data-type={skill.type}
                            onclick={() => add(skill)}
                        >
                            <name>{skill.name}</name>

                            {#if level}
                                <learned>Lvl {level}</learned>
                            {/if}
                        </button>
                    {/each}

                    {#if filter.text && !addable.length}
                        <none>None</none>
                    {/if}
                {:else}
                    <message>Remove a move to add another.</message>
                {/if}

                {#each copy.moves as name (name)}
                    <move data-type={skills.get(name).type}>
                        <name>{name}</name>

                        <button
                            aria-label="Remove {name}"
                            onclick={() => copy.forget(name)}
                        ></button>
                    </move>
                {/each}
            </moves>
        </contents>

        <button onclick={close}>Cancel</button>
        <button class="save" onclick={save}>Save</button>
    </copy-editor>
</dialog>
