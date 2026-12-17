<script>
    import { getContext, setContext, tick } from "svelte";

    import { Game } from "@js/game.svelte.js";
    import { Hold } from "@js/schedule/hold.svelte.js";

    import ShowDone from "@components/ShowDone.svelte";
    import Day from "@components/schedule/Day.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    const game = getContext(Game);
    const hold = new Hold(game, keepNextEntryInPlace);
    const days = game.timeline.days;

    setContext(Hold, hold);

    let isOpen = $state(false);

    const monthAndYear = { month: "long", year: "numeric" };
    const monthOf = (day) => day.date.toLocaleDateString("en-US", monthAndYear);
    const months = Map.groupBy(days, monthOf);

    const isDayBehind = (day) => day.schedules.every(hold.shown.isBehind);
    const isShown = (day) => isOpen || !isDayBehind(day);

    const daysBehind = $derived(days.filter(isDayBehind));

    async function keepNextEntryInPlace(fold) {
        const uncheckedBox = "entry > label > input:not(:checked)";
        const next = document.querySelector(uncheckedBox);
        const top = next?.getBoundingClientRect().top;

        fold();
        await tick();

        if (next) window.scrollBy(0, next.getBoundingClientRect().top - top);
    }
</script>

<PageTitle name="Schedule" />

<ShowDone count={daysBehind.length} noun="day" bind:isOpen />

{#each months as [month, daysOfMonth] (month)}
    {#if daysOfMonth.some(isShown)}
        <section>
            <h2>{month}</h2>

            {#each daysOfMonth as day, index (day)}
                {#if isShown(day)}
                    <Day {day} previous={daysOfMonth[index - 1]} />
                {/if}
            {/each}
        </section>
    {/if}
{/each}
