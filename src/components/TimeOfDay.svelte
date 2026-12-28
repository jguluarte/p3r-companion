<script>
    import { TIME_OF_DAY } from "@constants";

    let { time } = $props();

    // prettier-ignore
    const words = {
        [TIME_OF_DAY.early_morning]: "Early morning",
        [TIME_OF_DAY.morning]:       "Morning",
        [TIME_OF_DAY.lunch]:         "Lunch",
        [TIME_OF_DAY.afternoon]:     "Afternoon",
        [TIME_OF_DAY.daytime]:       "Daytime",
        [TIME_OF_DAY.after_school]:  "After school",
        [TIME_OF_DAY.evening]:       "Evening",
        [TIME_OF_DAY.dark_hour]:     "Dark Hour",
    };
</script>

<time-of-day data-time={time}>{words[time]}</time-of-day>
