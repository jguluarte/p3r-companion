import { ACTIVITY_TYPES } from "@constants";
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

class Saveable extends BaseActivity {
    constructor(data) {
        super(data);
        this.id = data.id;
    }
}

export class Activity extends Saveable {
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

export class Social extends RankedActivity {
    get stat() {
        return [this.arcana]
    }
}

export class Persona extends BaseActivity {
    _tags = [];

    get lines() {
        const { id, personas, fusions } = this;

        const lines = [
            personas && new PersonasToHave(`${id}_have`, personas),
            fusions && new PersonasToFuse(`${id}_fuse`, fusions),
        ];

        return lines.filter(Boolean);
    }
}

class PersonaLine extends Saveable {
    constructor(id, names) {
        const checkOffs = names.map((name) => new PersonaCheckOff({ name }));

        super({ id, activities: checkOffs });
    }

    get count() {
        return this.activities.length;
    }
}

export class PersonasToHave extends PersonaLine {
    type = ACTIVITY_TYPES.PERSONA;

    get text() {
        if (this.count === 1) return "Have 1 Persona (cards or fusion)";

        return `Have these ${this.count} Personas (cards or fusion)`;
    }
}

export class PersonasToFuse extends PersonaLine {
    type = ACTIVITY_TYPES.FUSE;

    get text() {
        if (this.count === 1) return "Fuse 1 Persona";

        return `Fuse ${this.count} Personas`;
    }
}

export class PersonaCheckOff extends BaseActivity {}

export class Steps extends BaseActivity {
    _tags = [];
}

export class Answers extends BaseActivity {
    _tags = [];

    get steps() {
        return this.answers;
    }
}

const _MAP = new Map([
    [ACTIVITY_TYPES.STAT, Stat],
    [ACTIVITY_TYPES.SOCIAL, Social],
    [ACTIVITY_TYPES.PERSONA, Persona],
    [ACTIVITY_TYPES.ANSWERS, Answers],
    [ACTIVITY_TYPES.STEPS, Steps],
]);
