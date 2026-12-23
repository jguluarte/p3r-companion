<script>
    import { LOCALE, MONTH_DAY, SCHEDULE_TYPE } from "@constants";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./Activity.svelte";
    import SocialLinkEvent from "./SocialLinkEvent.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };

    const dateText = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));
</script>

<day>
    <header>{dateText} <weekday>{weekday}</weekday></header>

    {#each day.times as [timeOfDay, schedules]}
        <DaySlice {timeOfDay}>
            {#each schedules as schedule}
                {#if schedule.type === SCHEDULE_TYPE.social}
                    <SocialLinkEvent event={schedule} />
                {:else}
                    <Activity activity={schedule} />
                {/if}
            {/each}
        </DaySlice>
    {/each}
</day>
