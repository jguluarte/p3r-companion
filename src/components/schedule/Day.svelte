<script>
    import { LOCALE, MONTH_DAY, SCHEDULE_TYPE } from "@constants";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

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
        <time-of-day data-time={timeOfDay}>
            <header>{TIME_OF_DAY_TEXT[timeOfDay]}</header>

            <entries>
                {#each schedules as schedule}
                    {#if schedule.type === SCHEDULE_TYPE.social}
                        <SocialLinkEvent event={schedule} />
                    {:else}
                        <Activity activity={schedule} />
                    {/if}
                {/each}
            </entries>
        </time-of-day>
    {/each}
</day>
