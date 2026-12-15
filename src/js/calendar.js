export class Calendar {
  slots = {
    EM: ["Early morning", 0],
    M: ["Morning", 1],
    L: ["Lunch", 2],
    A: ["Afternoon", 3],
    D: ["Daytime", 4],
    AS: ["After school", 5],
    E: ["Evening", 6],
    DH: ["Dark Hour", 7],
  };
  year(month) {
    return month >= 4 ? 2009 : 2010;
  }
  dateKey(month, day) {
    return this.year(month) * 10000 + month * 100 + day;
  }
  hasSlot(slot) {
    return Object.hasOwn(this.slots, slot);
  }
  slotOrder(slot) {
    return this.slots[slot][1];
  }
}
