import { describe, it, expect } from "vitest";
import { FusionRule } from "../fusion.js";

const makePersona = (n, a, l, k = "n", rec) => ({ n, a, l, k, rec });
const personas = [
  makePersona("Orpheus", "Fool", 1),
  makePersona("Slime", "Fool", 12),
  makePersona("Ose", "Fool", 41),
  makePersona("Nekomata", "Magician", 3),
  makePersona("Jack Frost", "Magician", 8),
  makePersona("Jack-o'-Lantern", "Magician", 15),
  makePersona("Hua Po", "Magician", 19),
  makePersona("Zorro", "Magician", 22, "d"),
  makePersona("Omoikane", "Hierophant", 7),
  makePersona("Berith", "Hierophant", 13),
  makePersona("Shiisaa", "Hierophant", 23),
  makePersona("Pisaca", "Death", 15),
  makePersona("Thanatos", "Death", 78, "s", [
    "Pisaca",
    "Pale Rider",
    "Loa",
    "Samael",
    "Mot",
    "Alice",
  ]),
  makePersona("Nidhoggr", "Aeon", 47),
  makePersona("Messiah", "Judgement", 91, "s", ["Orpheus", "Thanatos"]),
];
const named = (name) => personas.find((persona) => persona.n === name);

const arcana = ["Fool", "Magician", "Hierophant", "Death", "Judgement", "Aeon"];
/* the pairs these tests fuse, from data/chart.json; the rest make nothing */
const chart = arcana.map(() => arcana.map(() => -1));
for (const [first, second, result] of [
  ["Fool", "Magician", "Hierophant"],
  ["Magician", "Magician", "Magician"],
]) {
  const index = arcana.indexOf(result);
  chart[arcana.indexOf(first)][arcana.indexOf(second)] = index;
  chart[arcana.indexOf(second)][arcana.indexOf(first)] = index;
}

const rule = new FusionRule({ arcana, chart, personas });
const fuse = (first, second, leftOut) =>
  rule.fuse(named(first), named(second), leftOut);

describe("a fusion of two Arcana", () => {
  it("makes a Persona of the Arcana the chart gives", () => {
    expect(fuse("Slime", "Jack Frost").result.a).toBe("Hierophant");
  });

  it("makes the lowest at or above the average level plus one", () => {
    expect(fuse("Slime", "Hua Po").result).toBe(named("Shiisaa"));
  });

  it("makes the highest of the Arcana when the levels add up past it", () => {
    const fusion = fuse("Ose", "Hua Po");
    expect(fusion.result).toBe(named("Shiisaa"));
    expect(fusion.capped).toBe(true);
  });

  it("skips a Persona left out", () => {
    const leftOut = new Set([named("Berith")]);
    expect(fuse("Slime", "Jack Frost", leftOut).result).toBe(named("Shiisaa"));
  });
});

describe("a fusion within one Arcana", () => {
  it("makes the highest at or below the average level plus one", () => {
    const fusion = fuse("Nekomata", "Hua Po");
    expect(fusion.result).toBe(named("Jack Frost"));
    expect(fusion.guidesDiffer).toBe(false);
  });

  it("never makes one of its ingredients", () => {
    expect(fuse("Jack Frost", "Hua Po").result).toBe(named("Nekomata"));
  });

  it("is marked where the guides' rules give different Personas", () => {
    expect(fuse("Jack Frost", "Zorro").guidesDiffer).toBe(true);
  });
});

describe("a special recipe of two Personas", () => {
  it("makes its Persona", () => {
    const fusion = fuse("Orpheus", "Thanatos");
    expect(fusion.result).toBe(named("Messiah"));
    expect(fusion.special).toBe(true);
  });
});

describe("a pair that makes nothing", () => {
  it("has no Arcana on the chart", () => {
    expect(fuse("Pisaca", "Nidhoggr")).toBeNull();
  });

  it("is a Persona with itself", () => {
    expect(fuse("Slime", "Slime")).toBeNull();
  });
});

describe("the table of every fusion", () => {
  it("finds a fusion by its result", () => {
    const fusions = rule.table().byResult.get(named("Messiah"));
    expect(fusions.length).toBe(1);
    expect(fusions[0].first).toBe(named("Orpheus"));
    expect(fusions[0].second).toBe(named("Thanatos"));
  });
});
