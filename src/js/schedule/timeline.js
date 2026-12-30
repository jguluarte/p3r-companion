import { ACTIVITY_TYPES, LOCATION, TIME_OF_DAY } from "@constants";
import * as schema from "@js/schedule/schema.js";
import { activityFactory } from "@js/schedule/activity.js";

const byDate = (first, second) => first.date - second.date;

const isBondRankUp = (activity) => activity.arcana && activity.hasRankUp;

const needsPersona = (activity) => activity.arcana && !activity.story;

const isEveningAtTartarus = ({ time, location }) =>
    time === TIME_OF_DAY.evening && location === LOCATION.tartarus;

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

        return before.findLast(({ type }) => type === ACTIVITY_TYPES.PERSONA);
    }

    daysUntilNextLongDarkHour(night) {
        const later = this.days.filter(({ date }) => date > night.date);
        const next = later.find((day) => day.hasLongDarkHour) ?? later.at(-1);

        return later.filter(({ date }) => date <= next.date);
    }

    arcanaNeededAfter(night) {
        const days = this.daysUntilNextLongDarkHour(night);
        const activities = days.flatMap((day) => day.activities);
        const arcana = activities.filter(needsPersona).map((a) => a.arcana);

        return [...new Set(arcana)];
    }

    get bondRankUps() {
        return this.activities.filter(isBondRankUp);
    }
}

export class Day {
    constructor(data) {
        this.date = data.date;

        this.timeSlots = Object.keys(TIME_OF_DAY)
            .filter((time) => data[time])
            .map((time) => new TimeSlot(this.date, time, data[time]));
    }

    static fromYAML(yaml) {
        return new Day(schema.Day.parse(yaml));
    }

    get activities() {
        return this.timeSlots.flatMap((slot) => slot.activities);
    }

    get hasLongDarkHour() {
        const hasDarkHour = this.timeSlots.some(
            ({ time }) => time === TIME_OF_DAY.dark_hour,
        );

        return hasDarkHour && this.activities.some(isEveningAtTartarus);
    }
}

class TimeSlot {
    constructor(date, time, activities) {
        this.time = time;
        this.activities = activities.map((data) =>
            activityFactory({ ...data, date, time }),
        );
    }
}
