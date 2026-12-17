<script>
    import { getContext } from "svelte";

    import { TIME_OF_DAY } from "@constants";
    import { Game } from "@js/game.svelte.js";
    import { Hold } from "@js/schedule/hold.svelte.js";
    import * as Schedule from "@js/schedule/schedule.js";

    import ShowDone from "@components/ShowDone.svelte";
    import Activity from "@components/schedule/Activity.svelte";
    import SocialLinkEvent from "@components/schedule/SocialLinkEvent.svelte";
    import PersonaChecklist from "@components/schedule/PersonaChecklist.svelte";

    let { day, previous } = $props();

    const game = getContext(Game);
    const hold = getContext(Hold);

    let isOpen = $state(false);

    const ENTRY_OF_SCHEDULE = new Map([
        [Schedule.Activity, Activity],
        [Schedule.SocialLinkEvent, SocialLinkEvent],
        [Schedule.PersonaChecklist, PersonaChecklist],
    ]);

    const entryOf = (schedule) => ENTRY_OF_SCHEDULE.get(schedule.constructor);

    const monthAndDay = { month: "numeric", day: "numeric" };
    const weekdayOnly = { weekday: "short" };

    const shortDate = (date) => date.toLocaleDateString("en-US", monthAndDay);
    const weekdayOf = (date) => date.toLocaleDateString("en-US", weekdayOnly);
    const isDarkHour = (timeOfDay) => timeOfDay === TIME_OF_DAY.DARK_HOUR;

    const date = $derived(shortDate(day.date));
    const weekday = $derived(weekdayOf(day.date));
    const current = $derived(game.isToday(day) ? "date" : undefined);

    const freeDays = $derived(previous ? day.freeDaysSince(previous) : []);
    const freeBefore = $derived(listDates(freeDays.map(shortDate)));

    function listDates(dates) {
        if (dates.length > 3) return `${dates[0]}–${dates.at(-1)}`;

        return dates.join(", ");
    }

    const times = $derived(day.times);
    const isBehind = (schedule) => hold.shown.isBehind(schedule);

    const isTimeBehind = (timeOfDay) => times.get(timeOfDay).every(isBehind);

    const foldsAlone = (schedule) => {
        return isBehind(schedule) && !isTimeBehind(schedule.timeOfDay);
    };

    const timesBehind = $derived([...times.keys()].filter(isTimeBehind));
    const linesBehind = $derived(day.schedules.filter(foldsAlone).length);

    const isShown = (schedule) => isOpen || !isBehind(schedule);
    const isTimeShown = (timeOfDay) => isOpen || !isTimeBehind(timeOfDay);
</script>

<day aria-current={current}>
    <heading>
        <h3>{date} <weekday>{weekday}</weekday></h3>

        <ShowDone
            names={timesBehind}
            count={linesBehind}
            noun="line"
            bind:isOpen
        />

        {#if freeBefore}<free>Free before: {freeBefore}</free>{/if}
    </heading>

    {#each times as [timeOfDay, schedules] (timeOfDay)}
        {#if isTimeShown(timeOfDay)}
            <time-of-day>
                <h4 class:dark-hour={isDarkHour(timeOfDay)}>{timeOfDay}</h4>

                <entries>
                    {#each schedules.filter(isShown) as schedule (schedule)}
                        {@const ScheduleEntry = entryOf(schedule)}
                        <ScheduleEntry {schedule} />
                    {/each}
                </entries>
            </time-of-day>
        {/if}
    {/each}
</day>
