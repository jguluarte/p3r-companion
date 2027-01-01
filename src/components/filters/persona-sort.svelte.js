import { LOCALE, PERSONA_COLUMN, SORT } from "@constants";

const byLevel = (a, b) => a.level - b.level;
const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);

export class PersonaSort {
    column = $state(PERSONA_COLUMN.arcana);
    direction = $state(SORT.ascending);

    #byColumn;

    constructor(arcanaNames) {
        const arcanaRank = ({ arcana }) => arcanaNames.indexOf(arcana);

        this.#byColumn = {
            [PERSONA_COLUMN.name]: byName,
            [PERSONA_COLUMN.level]: byLevel,
            [PERSONA_COLUMN.arcana]: (a, b) => arcanaRank(a) - arcanaRank(b),
        };
    }

    get isDescending() {
        return this.direction === SORT.descending;
    }

    isBy = (column) => this.column === column;

    directionFor = (column) => (this.isBy(column) ? this.direction : null);

    toggle = (column) => {
        const shouldReverse = this.isBy(column) && !this.isDescending;

        this.column = column;
        this.direction = shouldReverse ? SORT.descending : SORT.ascending;
    };

    compare = (a, b) => {
        const compared = this.#byColumn[this.column](a, b);
        const directed = this.isDescending ? -compared : compared;

        return directed || byLevel(a, b) || byName(a, b);
    };

    capture() {
        return { column: this.column, direction: this.direction };
    }

    restore({ column, direction }) {
        this.column = column;
        this.direction = direction;
    }
}
