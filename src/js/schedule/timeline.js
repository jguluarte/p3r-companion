import { TIME_OF_DAY } from "@constants";
import * as schema from "@js/schedule/schema.js";
import { activityFactory } from "@js/schedule/activity.js";

const byDate = (first, second) => first.date - second.date;

export class Timeline {
    constructor(days) {
        this.days = days.toSorted(byDate);
    }

    static fromYAML(yaml) {
        const days = schema.Timeline.parse(yaml);

        return new Timeline(days.map( (day) => new Day(day) ));
    }
}

export class Day {
    constructor(data) {
        this.date = data.date;

        this.times = Object.keys(TIME_OF_DAY)
            .filter((time) => data[time])
            .map((time) => new DaySlice(time, data[time]));
    }

    static fromYAML(yaml) {
        return new Day(
            schema.Day.parse(yaml)
        );
    }
}

class DaySlice {
    constructor(time, activities) {
        this.time = time;
        this.activities = activities.map(activityFactory);
    }
}
