<script>
    import { getContext } from "svelte";

    import { Game } from "@js/game.svelte.js";

    import Day from "@components/schedule/Day.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    const game = getContext(Game);

    const monthAndYear = { month: "long", year: "numeric" };
    const monthOf = (day) => day.date.toLocaleDateString("en-US", monthAndYear);

    const months = Map.groupBy(game.timeline.days, monthOf);
</script>

<PageTitle name="Schedule" />

{#each months as [month, days]}
    <section>
        <h2>{month}</h2>

        {#each days as day, index}
            <Day {day} previous={days[index - 1]} />
        {/each}
    </section>
{/each}
