const PHONE = /^Accept (\w+)'s phone invite/;
const SETUP = [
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
const STAT_OF = [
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

export class LineKinds {
  #socialStats;
  #arcanaOf = new Map();
  #rankUp;
  #hangout;
  constructor(socialLinks, socialStats) {
    this.#socialStats = socialStats;
    for (const [arcana, link] of Object.entries(socialLinks))
      if (link.schedule_name) this.#arcanaOf.set(link.schedule_name, arcana);
    const arcanas = Object.keys(socialLinks).join("|");
    this.#rankUp = new RegExp(`→ (${arcanas}) (\\d+)`);
    const names = [...this.#arcanaOf.keys()].join("|");
    this.#hangout = new RegExp(`^(${names})(?= \\(| →| event|$)`);
  }
  classify(text) {
    const rankUp = text.match(this.#rankUp);
    if (rankUp) {
      const arcana = rankUp[1];
      return {
        category: "sl",
        arcana,
        rank: +rankUp[2],
        story:
          arcana === "Fool" ||
          arcana === "Death" ||
          arcana === "Judgement" ||
          /^(Story|Automatic|Reach floor)/.test(text),
      };
    }
    const hangout = text.match(this.#hangout);
    if (hangout)
      return { category: "sl", arcana: this.#arcanaOf.get(hangout[1]) };
    const phone = text.match(PHONE);
    if (phone && this.#arcanaOf.has(phone[1]))
      return { category: "sl", arcana: this.#arcanaOf.get(phone[1]) };
    for (const [pattern, arcana] of SETUP)
      if (pattern.test(text)) return { category: "sl", arcana, story: true };
    if (/Linked Episode/.test(text)) return { category: "link" };
    if (
      /Velvet Room|[Ff]use |[Ff]usion|compendium|Persona|Colorless Mask/.test(
        text,
      )
    )
      return { category: "vel" };
    if (/[Rr]equest|Elizabeth/.test(text)) return { category: "req" };
    if (
      /Tartarus|Reach floor|Reach level|Monad|missing person|Twilight/.test(
        text,
      ) ||
      /[Cc]hest|Reaper|Nyx|Story battle|Theurgy|Odd Morsel|materials out/.test(
        text,
      )
    )
      return { category: "tart" };
    if (
      /Class answer|Class question|[Ee]xam|Stay awake|Career experience|Summer school|Leave the classroom/.test(
        text,
      )
    )
      return { category: "cls", stat: this.#stat(text) };
    if (/^Dorm computer:/.test(text))
      return { category: "dorm", stat: this.#stat(text) };
    const stat = this.#stat(text);
    if (stat) return { category: "stat", stat };
    if (/^Club Escapade: buy/.test(text)) return { category: "money" };
    if (/Sell|¥|part-time|fortune reading|Police station/.test(text))
      return { category: "money" };
    if (
      /Read with|Cook with|Tea with|Make coffee|Watch TV|Watch a DVD/.test(
        text,
      ) ||
      /[Gg]arden|[Pp]lant |[Hh]arvest|Walk Koromaru|Brush Koromaru/.test(text)
    )
      return { category: "dorm" };
    if (/Story event|Automatic event/.test(text)) return { category: "story" };
    return { category: "misc" };
  }
  #stat(text) {
    for (const [pattern, stat] of STAT_OF) {
      const match = text.match(pattern);
      if (match) return typeof stat === "function" ? stat(match) : stat;
    }
    const software = Object.keys(this.#socialStats.software).find((name) =>
      text.startsWith(`Dorm computer: ${name}`),
    );
    if (software) return this.#socialStats.software[software].stat;
    const classActivity = Object.keys(this.#socialStats.class).find((start) =>
      text.startsWith(start),
    );
    if (classActivity) return this.#socialStats.class[classActivity].stat;
    return null;
  }
}
