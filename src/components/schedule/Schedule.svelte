<script module>
    import * as ScheduleClass from "@js/schedule/schedule.js";

    import Warning from "./Warning.svelte";
    import Activity from "./Activity.svelte";
    import StatBoost from "./StatBoost.svelte";
    import PersonaGoal from "./PersonaGoal.svelte";
    import SocialLinkEvent from "./SocialLinkEvent.svelte";

    const SCHEDULE_COMPONENT = new Map([
        [ScheduleClass.Warning, Warning],
        [ScheduleClass.Activity, Activity],
        [ScheduleClass.StatBoost, StatBoost],
        [ScheduleClass.PersonaGoal, PersonaGoal],
        [ScheduleClass.SocialLinkEvent, SocialLinkEvent],
    ]);

    export class UndrawableSchedule extends Error {
        constructor(Class) {
            super(`No component draws a ${Class.name}`);
        }
    }

    function componentFor(Class) {
        if (!SCHEDULE_COMPONENT.has(Class)) throw new UndrawableSchedule(Class);

        return SCHEDULE_COMPONENT.get(Class);
    }
</script>

<script>
    let { schedule } = $props();

    const Component = $derived(
        componentFor(schedule.constructor)
    );
</script>

<Component {schedule} />
