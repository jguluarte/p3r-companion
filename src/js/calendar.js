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
export const yr = (m) => (m >= 4 ? 2009 : 2010);
export const sk = (m, d) => yr(m) * 10000 + m * 100 + d;
