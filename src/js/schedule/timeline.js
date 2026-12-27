import { ACTIVITY_TYPES, TIME_OF_DAY } from "@constants";
import * as schema from "@js/schedule/schema.js";
import { activityFactory } from "@js/schedule/activity.js";

const byDate = (first, second) => first.date - second.date;

const isBondRankUp = (line) => line.arcana && line.hasRankUp;

const isPersonasLine = (line) => line.type === ACTIVITY_TYPES.PERSONA;

const describeActivity = ({ date, time, text = "" }) => {
    const day = `${date.getMonth() + 1}/${date.getDate()}`;

    return `${day} ${time} "${text.slice(0, 40)}"`;
};

const describeGroup = (group) => {
    const activities = group.map(describeActivity).join(", ");

    return `${group[0].id}: ${activities}`;
};

export class DuplicateIds extends Error {
    constructor(groups) {
        super(groups.map(describeGroup).join("\n"));
    }
}

export class Timeline {
    constructor(days) {
        this.days = days.toSorted(byDate);

        this.#refuseDuplicateIds();
    }

    static fromYAML(yaml) {
        return new Timeline(yaml.map((day) => Day.fromYAML(day)));
    }

    #refuseDuplicateIds() {
        const groups = Map.groupBy(this.activities, ({ id }) => id).values();
        const duplicates = [...groups].filter((group) => group.length > 1);

        if (duplicates.length) throw new DuplicateIds(duplicates);
    }

    get activities() {
        return this.days.flatMap((day) => day.activities);
    }

    activityWithId(id) {
        return this.activities.find((activity) => activity.id === id);
    }

    personasLineBefore(activity) {
        const { activities } = this;
        const before = activities.slice(0, activities.indexOf(activity));

        return before.findLast(isPersonasLine);
    }

    get bondRankUps() {
        return this.activities.filter(isBondRankUp);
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
        return new Day(schema.Day.parse(yaml));
    }

    get activities() {
        return this.times.flatMap((slice) => slice.activities);
    }
}

class DaySlice {
    constructor(date, time, activities) {
        this.time = time;
        this.activities = activities.map((data) =>
            activityFactory({ ...data, date, time }),
        );
    }
}
