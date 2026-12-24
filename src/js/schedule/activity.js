import { ACTIVITY_TYPES, JOB, SOCIAL_STAT } from "@constants";

export const activityFactory = (data) => {
    const klass = _MAP.get(data.type) ?? Activity;
    return new klass(data);
};

const hyphenated = (part) => String(part).replace(/[\s_]+/g, "-");

class BaseActivity {
    #id;
    flags = [];

    constructor({ id, ...data }) {
        Object.assign(this, data);

        this.#id = id;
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
        // prettier-ignore
        return [
            this.story && "story",
            this.type,
            this.location,
            this.sub_location,
        ]
    }
}

// prettier-ignore
export class Activity extends BaseActivity { }

class RankedActivity extends Activity {
    constructor(data) {
        super(data);
        // prettier-ignore
        this.type = this.stat
    }

    get _tags() {
        // prettier-ignore
        return super._tags.flat()
    }

    get _subject() {
        // prettier-ignore
        return [this.hasRankUp && `rank ${this.rank}`]
    }

    get hasRankUp() {
        return !!this.rank;
    }
}

// prettier-ignore
export class Stat extends RankedActivity { }

export class Job extends Activity {
    static #STATS = Object.freeze({
        [JOB.cafe]: [SOCIAL_STAT.charm, SOCIAL_STAT.courage],
        [JOB["be blue v"]]: [SOCIAL_STAT.courage, SOCIAL_STAT.academics],
        [JOB["screen shot"]]: [SOCIAL_STAT.charm, SOCIAL_STAT.academics],
    });

    get stat() {
        // prettier-ignore
        return Job.#STATS[this.job]
    }

    get _tags() {
        // prettier-ignore
        return [this.job, ...this.stat, this.location]
    }

    get _subject() {
        // prettier-ignore
        return [this.job]
    }
}

export class Request extends Activity {
    get _tags() {
        // prettier-ignore
        return [
            this.story && "story",
            this.type,
            this.request && `#${this.request}`,
            this.location,
            this.sub_location,
        ]
    }

    get _subject() {
        // prettier-ignore
        return [this.request]
    }
}

export class LinkedEpisode extends Activity {
    get _tags() {
        // prettier-ignore
        return [
            this.character,
            `#${this.episode}`,
            this.location,
            this.sub_location,
        ]
    }

    get _subject() {
        // prettier-ignore
        return [this.character, this.episode]
    }
}

export class Social extends RankedActivity {
    get stat() {
        // prettier-ignore
        return [this.arcana]
    }
}

// prettier-ignore
export class Branched extends Social { }

// prettier-ignore
export class Compendium extends BaseActivity { }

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
