<script>
    import { dlcPackWithId } from "@js/dlc/pack.js";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";

    let { data } = $props();

    const { game } = $derived(data);
    const { ownedDLC, bondRanks } = $derived(game);

    const isOwned = (dlc) => ownedDLC.has(dlcPackWithId(dlc));

    const isReached = ([arcana, rank]) => bondRanks.get(arcana) >= rank;

    const isAvailable = (persona) => {
        if (!persona.hasPrerequisites) return true;

        const { dlc, ...neededRanks } = persona.prerequisites;

        if (dlc && !isOwned(dlc)) return false;

        return Object.entries(neededRanks).every(isReached);
    };

    const personas = $derived(
        [...game.personas.values()].filter(isAvailable),
    );
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} />
</section>
