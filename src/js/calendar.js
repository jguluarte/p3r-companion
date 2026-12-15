export const SLOTS = {
  EM: ["Early morning", 0],
  M: ["Morning", 1],
  L: ["Lunch", 2],
  A: ["Afternoon", 3],
  D: ["Daytime", 4],
  AS: ["After school", 5],
  E: ["Evening", 6],
  DH: ["Dark Hour", 7],
};
export const year = (month) => (month >= 4 ? 2009 : 2010);
export const dateKey = (month, day) => year(month) * 10000 + month * 100 + day;

export class Calendar {
  hasSlot(slot) {
    return Object.hasOwn(SLOTS, slot);
  }
  slotOrder(slot) {
    return SLOTS[slot][1];
  }
  dateKey(month, day) {
    return dateKey(month, day);
  }
}
