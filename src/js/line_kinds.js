export const PHONE = /^Accept (\w+)'s phone invite/;
export const SETUP = [
  [/^(Talk to )?Chihiro on 2F/, "Justice"],
  [/give Maiko/, "Hanged Man"],
  [/Bookworms|Persimmon Leaf/, "Hierophant"],
  [/monk|^Drinks in order/, "Tower"],
  [/young man's pen|Red Fountain Pen/, "Sun"],
];
export const CATS = {
  link: "Linked Episode",
  vel: "Persona",
  req: "Request",
  tart: "Tartarus",
  cls: "School",
  stat: "Stats",
  money: "Money",
  dorm: "Dorm",
  story: "Story",
  misc: "",
};
export const FORCED = /^(Story event|Story battle|Automatic event)/;
/* which social stat a line raises. Sources: MegaTen Wiki (Social Stat,
           P3R table), Dexerto (arcade schedule), RPG Site (social stats guide).
   Be Blue V and Screen Shot jobs stay untagged: the sources disagree on their stats */
export const STAT_OF = [
  [/→ (Courage|Charm|Academics)/, (m) => m[1]],
  [/^Arcade: You're the Answer/, "Academics"],
  [/^Arcade: House of the Deceased/, "Courage"],
  [/^Arcade: High School of Youth/, "Charm"],
  [/^Arcade: raise Persona stats/, "Persona stats"],
  [/Big Eater Challenge/, "Academics, Charm, Courage"],
  [/^Wild Duck Burger/, "Courage"],
  [/^Wakatsu/, "Academics"],
  [/^Hagakure Ramen/, "Charm?"],
  [/^Karaoke/, "Courage"],
  [/^Study/, "Academics" /* the schedule's own study lines raise Academics */],
  [/^Nurse's office medicine/, "Courage"],
  [/^Paulownia cafe: part-time job/, "Charm, Courage"],
];
export const STAT_NOTE = {
  "Charm?":
    "RPG Site and the schedule (PowerPyx, 6/4) say Charm; MegaTen Wiki says Courage",
};
