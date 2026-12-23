import { TIME_OF_DAY } from "@constants";
import * as schema from "@js/schedule/schema.js";
import { Activity } from "@js/schedule/activity.js";

const byDate = (first, second) => first.date - second.date;

export class Timeline {
    constructor(days) {
        this.days = days.toSorted(byDate);
    }

    static fromYAML(yaml) {
        return new Timeline(yaml.map((day) => Day.fromYAML(day)));
    }

    get months() {
        const byMonth = Map.groupBy(this.days, ({ date }) => date.getMonth());

        return [...byMonth.values()].map((days) => new Month(days));
    }
}

export class Month {
    constructor(days) {
        this.date = days[0].date;
        this.days = days;
    }
}

export class Day {
    constructor(data) {
        this.date = data.date;

        const times = Object.keys(TIME_OF_DAY)
            .filter((time) => data[time])
            .map((time) => [time, data[time].map(Activity.load)]);

        this.times = new Map(times);
    }

    static fromYAML(yaml) {
        return new Day(schema.Day.parse(yaml));
    }
}
