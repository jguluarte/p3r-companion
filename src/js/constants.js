export const TIME_OF_DAY = Object.freeze({
  EARLY_MORNING: "Early morning",
  MORNING: "Morning",
  LUNCH: "Lunch",
  AFTERNOON: "Afternoon",
  DAYTIME: "Daytime",
  AFTER_SCHOOL: "After school",
  EVENING: "Evening",
  DARK_HOUR: "Dark Hour",
});

export const ELEMENT = Object.freeze({
  SLASH: "slash",
  STRIKE: "strike",
  PIERCE: "pierce",
  FIRE: "fire",
  ICE: "ice",
  ELEC: "elec",
  WIND: "wind",
  LIGHT: "light",
  DARK: "dark",
  ALMIGHTY: "almighty",
});

export const ELEMENT_LABEL = Object.freeze({
  [ELEMENT.SLASH]: { name: "Slash", short: "Sl" },
  [ELEMENT.STRIKE]: { name: "Strike", short: "Stk" },
  [ELEMENT.PIERCE]: { name: "Pierce", short: "Pi" },
  [ELEMENT.FIRE]: { name: "Fire", short: "Fi" },
  [ELEMENT.ICE]: { name: "Ice", short: "Ic" },
  [ELEMENT.ELEC]: { name: "Elec", short: "El" },
  [ELEMENT.WIND]: { name: "Wind", short: "Wi" },
  [ELEMENT.LIGHT]: { name: "Light", short: "Li" },
  [ELEMENT.DARK]: { name: "Dark", short: "Da" },
  [ELEMENT.ALMIGHTY]: { name: "Almighty", short: "Al" },
});

export const AFFINITY = Object.freeze({
  NORMAL: "normal",
  WEAK: "weak",
  RESIST: "resist",
  NULL: "null",
  REPEL: "repel",
  DRAIN: "drain",
});

export const AFFINITY_LABEL = Object.freeze({
  [AFFINITY.NORMAL]: { name: "normal", short: "·" },
  [AFFINITY.WEAK]: { name: "Weak", short: "Wk" },
  [AFFINITY.RESIST]: { name: "Resist", short: "Rs" },
  [AFFINITY.NULL]: { name: "Null", short: "Nu" },
  [AFFINITY.REPEL]: { name: "Repel", short: "Rp" },
  [AFFINITY.DRAIN]: { name: "Drain", short: "Dr" },
});

export const ORIGIN = Object.freeze({
  NORMAL: "normal",
  SPECIAL: "special",
  LOCKED: "locked",
});
