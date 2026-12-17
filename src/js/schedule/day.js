function dayAfter(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

export class Day {
  constructor(schedules) {
    this.date = schedules[0].date;
    this.schedules = schedules;
  }

  get times() {
    return Map.groupBy(this.schedules, (schedule) => schedule.timeOfDay);
  }

  freeDaysSince(earlier) {
    const freeDays = [];
    let date = dayAfter(earlier.date);

    while (date < this.date) {
      freeDays.push(date);
      date = dayAfter(date);
    }

    return freeDays;
  }
}
