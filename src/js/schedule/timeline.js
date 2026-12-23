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

        // I think this should probably be a list, and sorted into the
        // appropriate order.
        const times = Object.keys(TIME_OF_DAY)
            .filter((time) => data[time])
            .map((time) => [time, data[time].map(activityFactory)]);

        this.times = new Map(times);
    }

    static fromYAML(yaml) {
        return new Day(
            schema.Day.parse(yaml)
        );
    }
}
