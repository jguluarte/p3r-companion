import { ACTIVITY_TYPES, JOB, SOCIAL_STAT } from "@constants";
import { Arcana } from "@js/arcana/arcana.js";

import * as schema from "./schema.js";

export const activityFactory = (data) => {
    const klass = _MAP.get(data.type) ?? Activity;
    return new klass(data);
};

class BaseActivity {
    constructor(data) {
        Object.assign(this, data);
    }

    get tags() {
        return this._tags.filter(Boolean);
    }

    get _tags() {
        return [
            this.story && "story",
            this.type,
            this.location,
            this.sub_location,
        ]
    }
}

export class Activity extends BaseActivity {
    constructor(data) {
        super(data);
        this.activities = (data.activities ?? []).map(activityFactory);
    }
}

class RankedActivity extends Activity {
    constructor(data) {
        super(data);
        this.type = this.stat
    }

    get _tags() {
        return super._tags.flat()
    }

    get hasRankUp() {
        return !!this.rank;
    }
}

export class Stat extends RankedActivity { }

export class Job extends Activity {
    static STATS = Object.freeze({
        [JOB.cafe]: [SOCIAL_STAT.charm, SOCIAL_STAT.courage],
    });

    get stat() {
        return Job.STATS[this.type]
    }

    get _tags() {
        return [this.type, ...this.stat, this.location]
    }
}

export class Social extends RankedActivity {
    get stat() {
        return [this.arcana]
    }
}

export class Branched extends Social { }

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
    ...Object.values(JOB).map((job) => [job, Job]),
]);
