import {
    ACTIVITY_TYPES,
    JOB,
    MAX_RANK,
    SOCIAL_STAT,
    TIME_OF_DAY,
} from "@constants";

export const activityFactory = (data) => {
    const klass = _MAP.get(data.type) ?? Activity;
    return new klass(data);
};

const hyphenated = (part) => String(part).replace(/[\s_]+/g, "-");

const dayOrder = Object.keys(TIME_OF_DAY);

export class Answer {
    #activity;
    #place;

    constructor(activity, place, text) {
        this.#activity = activity;
        this.#place = place;
        this.text = text;
    }

    get id() {
        return `${this.#activity.id}_answer-${this.#place + 1}`;
    }
}

class BaseActivity {
    #id;
    flags = [];

    constructor({ id, answers, ...data }) {
        const asAnswer = (text, place) => new Answer(this, place, text);

        Object.assign(this, data);

        this.#id = id;
        this.answers = answers?.map(asAnswer);
    }

    get id() {
        if (this.#id) return this.#id;

        const monthDay = `${this.date.getMonth() + 1}-${this.date.getDate()}`;

        const parts = [
            monthDay,
            this.time,
            this.type,
            this._subject,
            this.location,
            this.sub_location,
        ];

        return parts.flat().filter(Boolean).map(hyphenated).join("_");
    }

    get _subject() {
        return [];
    }

    get tags() {
        return [...this._tags, ...this.flags].filter(Boolean);
    }

    get _tags() {
        return [
            this.story && "story",
            this.type,
            this.location,
            this.sub_location,
        ];
    }

    isAfter(other) {
        const isSameDay = this.date.getTime() === other.date.getTime();

        if (!isSameDay) return this.date > other.date;

        return dayOrder.indexOf(this.time) > dayOrder.indexOf(other.time);
    }
}

export class Activity extends BaseActivity {}

class RankedActivity extends Activity {
    constructor(data) {
        super(data);
        this.type = this.stat;
    }

    get _tags() {
        return super._tags.flat();
    }

    get _subject() {
        return [this.hasRankUp && `rank ${this.rank}`];
    }

    get hasRankUp() {
        return !!this.rank;
    }
}

export class Stat extends RankedActivity {
    get isMaxed() {
        return this.rank === MAX_RANK.STAT;
    }
}

export class Job extends Activity {
    static #STATS = Object.freeze({
        [JOB.cafe]: [SOCIAL_STAT.charm, SOCIAL_STAT.courage],
        [JOB["be blue v"]]: [SOCIAL_STAT.courage, SOCIAL_STAT.academics],
        [JOB["screen shot"]]: [SOCIAL_STAT.charm, SOCIAL_STAT.academics],
    });

    get stat() {
        return Job.#STATS[this.job];
    }

    get _tags() {
        return [this.job, ...this.stat, this.location];
    }

    get _subject() {
        return [this.job];
    }
}

export class Request extends Activity {
    get _tags() {
        return [
            this.story && "story",
            this.type,
            this.request && `#${this.request}`,
            this.location,
            this.sub_location,
        ];
    }

    get _subject() {
        return [this.request];
    }
}

export class LinkedEpisode extends Activity {
    get _tags() {
        return [
            this.character,
            `#${this.episode}`,
            this.location,
            this.sub_location,
        ];
    }

    get _subject() {
        return [this.character, this.episode];
    }
}

export class Social extends RankedActivity {
    get stat() {
        return [this.arcana];
    }
}

export class Branched extends Social {}

export class Compendium extends BaseActivity {}

export class Fusion extends Compendium {
    get personas() {
        return this.fusions;
    }
}

const _MAP = new Map([
    [ACTIVITY_TYPES.STAT, Stat],
    [ACTIVITY_TYPES.SOCIAL, Social],
    [ACTIVITY_TYPES.BRANCHED, Branched],
    [ACTIVITY_TYPES.PERSONA, Compendium],
    [ACTIVITY_TYPES.FUSION, Fusion],
    [ACTIVITY_TYPES.JOB, Job],
    [ACTIVITY_TYPES.REQUEST, Request],
    [ACTIVITY_TYPES.LINKED_EPISODE, LinkedEpisode],
]);
