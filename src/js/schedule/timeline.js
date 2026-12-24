import { TIME_OF_DAY } from "@constants";
import * as schema from "@js/schedule/schema.js";
import { activityFactory } from "@js/schedule/activity.js";

const byDate = (first, second) => first.date - second.date;

export class DuplicateId extends Error {
    constructor(first, second) {
        const lines = `"${first.text}" and "${second.text}"`;

        super(`${lines} share the id "${first.id}"`);
    }
}

export class Timeline {
    constructor(days) {
        this.days = days.toSorted(byDate);

        this.#refuseDuplicateIds();
    }

    static fromYAML(yaml) {
        return new Timeline(yaml.map( (day) => Day.fromYAML(day) ));
    }

    #refuseDuplicateIds() {
        const activities = this.days.flatMap((day) => day.activities);
        const byId = Map.groupBy(activities, ({ id }) => id);
        const duplicates = [...byId.values()].find((group) => group.length > 1);

        if (duplicates) throw new DuplicateId(...duplicates);
    }
}

export class Day {
    constructor(data) {
        this.date = data.date;

        this.times = Object.keys(TIME_OF_DAY)
            .filter((time) => data[time])
            .map((time) => new DaySlice(this.date, time, data[time]));
    }

    static fromYAML(yaml) {
        return new Day(
            schema.Day.parse(yaml)
        );
    }

    get activities() {
        return this.times.flatMap((slice) => slice.activities);
    }
}

class DaySlice {
    constructor(date, time, activities) {
        this.time = time;
        this.activities = activities.map(
            (data) => activityFactory({ ...data, date, time }) );
    }
}
