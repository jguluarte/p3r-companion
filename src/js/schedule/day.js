export class Day {
    constructor(schedules) {
        this.date = schedules[0].date;
        this.schedules = schedules;
    }

    get times() {
        return Map.groupBy(this.schedules, (schedule) => schedule.timeOfDay);
    }
}
