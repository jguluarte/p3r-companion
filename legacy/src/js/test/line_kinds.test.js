import { describe, it, expect } from "vitest";
import { LineKinds } from "../line_kinds.js";

const socialLinks = {
  Fool: { schedule_name: null },
  Magician: { schedule_name: "Kenji" },
  Chariot: { schedule_name: "Kazushi" },
  "Hanged Man": { schedule_name: "Maiko" },
  Judgement: { schedule_name: null },
};
const socialStats = {
  software: { "Digital Cram School": { stat: "Academics" } },
  class: { "Class answer": { stat: "Charm" } },
};
const lineKinds = new LineKinds(socialLinks, socialStats);

describe("a rank-up line", () => {
  it("reads its Arcana and rank", () => {
    const kind = lineKinds.classify("Kazushi (2, Any, Any) → Chariot 2");
    expect(kind).toEqual({
      category: "sl",
      arcana: "Chariot",
      rank: 2,
      story: false,
    });
  });

  it("reads a two-word Arcana", () => {
    const kind = lineKinds.classify("Maiko (1, Any, Any) → Hanged Man 2");
    expect(kind).toEqual({
      category: "sl",
      arcana: "Hanged Man",
      rank: 2,
      story: false,
    });
  });

  it("is story for a story Social Link", () => {
    const kind = lineKinds.classify("Clear floor 230 → Judgement 3");
    expect(kind).toEqual({
      category: "sl",
      arcana: "Judgement",
      rank: 3,
      story: true,
    });
  });

  it("is story when an event brings it", () => {
    const kind = lineKinds.classify("Automatic event → Magician 1");
    expect(kind).toEqual({
      category: "sl",
      arcana: "Magician",
      rank: 1,
      story: true,
    });
  });
});

describe("a Social Link line with no rank", () => {
  it("reads a hangout's Arcana from its name", () => {
    const kind = lineKinds.classify("Kazushi event (1, 1)");
    expect(kind).toEqual({ category: "sl", arcana: "Chariot" });
  });

  it("reads a phone invite's Arcana from its name", () => {
    const kind = lineKinds.classify("Accept Kazushi's phone invite (2)");
    expect(kind).toEqual({ category: "sl", arcana: "Chariot" });
  });

  it("reads a setup step's Arcana from its word list", () => {
    const kind = lineKinds.classify("Talk to Chihiro on 2F");
    expect(kind).toEqual({ category: "sl", arcana: "Justice", story: true });
  });
});

describe("a line's stat", () => {
  it("is the class activity's stat on a School line", () => {
    const kind = lineKinds.classify("Class answer: middens");
    expect(kind).toEqual({ category: "cls", stat: "Charm" });
  });

  it("is none on a School line its data leaves out", () => {
    const kind = lineKinds.classify("Exam answer: May Blues");
    expect(kind).toEqual({ category: "cls", stat: null });
  });

  it("is the software's stat on a Dorm computer line", () => {
    const kind = lineKinds.classify("Dorm computer: Digital Cram School");
    expect(kind).toEqual({ category: "dorm", stat: "Academics" });
  });

  it("is the stat its word list gives an activity", () => {
    const kind = lineKinds.classify("Karaoke solo, Paulownia Mall");
    expect(kind).toEqual({ category: "stat", stat: "Courage" });
  });
});

describe("an activity line", () => {
  it("is a Linked Episode", () => {
    const kind = lineKinds.classify("Junpei: Linked Episode 1");
    expect(kind).toEqual({ category: "link" });
  });

  it("is a Persona line", () => {
    const kind = lineKinds.classify("Velvet Room: fuse Valkyrie");
    expect(kind).toEqual({ category: "vel" });
  });

  it("is a Request", () => {
    const kind = lineKinds.classify(
      "Yukari: get Pine Resin, finish request 12",
    );
    expect(kind).toEqual({ category: "req" });
  });

  it("is Tartarus", () => {
    const kind = lineKinds.classify("Story battle");
    expect(kind).toEqual({ category: "tart" });
  });

  it("is Money", () => {
    const kind = lineKinds.classify("Sell all materials");
    expect(kind).toEqual({ category: "money" });
  });

  it("is Dorm", () => {
    const kind = lineKinds.classify("Rooftop: harvest the tomato");
    expect(kind).toEqual({ category: "dorm" });
  });

  it("is Story", () => {
    const kind = lineKinds.classify("Story event (A Newfound Strength)");
    expect(kind).toEqual({ category: "story" });
  });

  it("is none of them", () => {
    const kind = lineKinds.classify("Skip weapons, save money for the arcade");
    expect(kind).toEqual({ category: "misc" });
  });
});
