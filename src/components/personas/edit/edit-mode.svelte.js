import { MAX_MOVES, STAT } from "@constants";

class Step {
    constructor(editMode) {
        this.editMode = editMode;
    }

    get persona() {
        return this.editMode.persona;
    }

    get copy() {
        return this.editMode.copy;
    }

    get isCurrent() {
        return this.editMode.current === this;
    }

    listen = (element) => {
        const jump = () => (this.editMode.current = this);

        element.ariaCurrent = this.isCurrent ? "step" : "false";
        element.addEventListener("click", jump);

        if (this.isCurrent) element.scrollIntoView({ block: "nearest" });

        return () => {
            element.ariaCurrent = null;
            element.removeEventListener("click", jump);
        };
    };
}

export class LevelStep extends Step {
    name = "Level";

    get value() {
        return this.copy.level;
    }

    set value(level) {
        this.copy.level = level;
        this.editMode.save();
    }
}

export class StatStep extends Step {
    constructor(editMode, stat) {
        super(editMode);

        this.name = stat;
    }

    get value() {
        return this.copy.stats.get(this.name);
    }

    set value(value) {
        this.copy.stats.set(this.name, value);
        this.editMode.save();
    }
}

export class LearnedMovesStep extends Step {
    name = "Learned on the way";

    #startLevel;

    constructor(editMode) {
        super(editMode);

        this.#startLevel = this.copy.level;
    }

    get moves() {
        const isOnTheWay = ([level]) =>
            this.#startLevel < level && level <= this.copy.level;

        return [...this.persona.moveset.levels]
            .filter(isOnTheWay)
            .flatMap(([, moves]) => moves);
    }

    get value() {
        return `${this.copy.moves.length} of ${MAX_MOVES} moves`;
    }

    get hasRoom() {
        return this.copy.moves.length < MAX_MOVES;
    }

    has(move) {
        return this.copy.moves.includes(move);
    }

    toggle(move) {
        const { moves } = this.copy;
        const others = moves.filter((held) => held !== move);

        this.copy.moves = this.has(move) ? others : [...moves, move];
        this.editMode.save();
    }
}

export class MoveSlotStep extends Step {
    #index;

    constructor(editMode, index) {
        super(editMode);

        this.#index = index;
        this.name = `Move ${index + 1} of ${MAX_MOVES}`;
    }

    get value() {
        return this.copy.moves[this.#index];
    }

    put = (move) => {
        this.copy.moves[this.#index] = move;
        this.editMode.save();
    };

    remove = () => {
        this.copy.moves.splice(this.#index, 1);
        this.editMode.save();
    };
}

export class EditMode {
    current = $state();

    constructor(persona, copy, save) {
        this.persona = persona;
        this.copy = copy;
        this.save = save;

        const statEntry = (stat) => [stat, new StatStep(this, stat)];
        const moveSlot = (_, index) => new MoveSlotStep(this, index);

        this.level = new LevelStep(this);
        this.learnedMoves = new LearnedMovesStep(this);
        this.stats = Object.fromEntries(Object.values(STAT).map(statEntry));
        this.slots = Array.from({ length: MAX_MOVES }, moveSlot);

        this.current = this.level;
    }

    get steps() {
        const { level, learnedMoves } = this;

        const learned = learnedMoves.moves.length ? [learnedMoves] : [];
        const stats = Object.values(this.stats);
        const slots = this.slots.slice(0, this.copy.moves.length + 1);

        return [level, ...learned, ...stats, ...slots];
    }

    get isFirst() {
        return this.current === this.steps.at(0);
    }

    get isLast() {
        return this.current === this.steps.at(-1);
    }

    back = () => this.#stepBy(-1);
    next = () => this.#stepBy(+1);

    #stepBy(distance) {
        const { steps } = this;
        const index = steps.indexOf(this.current) + distance;

        this.current = steps[index] ?? this.current;
    }
}
