import { describe, it, expect } from "vitest";
import { GameState } from "../game_state.js";

const chariot1 = { id: "4-23-AS-0", kind: { arcana: "Chariot", rank: 1 } };
const chariot2 = { id: "4-30-AS-0", kind: { arcana: "Chariot", rank: 2 } };
const chariot3 = { id: "5-7-AS-0", kind: { arcana: "Chariot", rank: 3 } };
const hangedMan1 = { id: "6-9-AS-0", kind: { arcana: "Hanged Man", rank: 1 } };
const chariot10 = { id: "11-12-AS-0", kind: { arcana: "Chariot", rank: 10 } };
const lines = [chariot1, chariot2, chariot3, hangedMan1, chariot10];

function checked(...checkedLines) {
  return new Set(checkedLines.map((line) => line.id));
}

describe("rank", () => {
  it("is 0 with nothing checked off", () => {
    const gameState = new GameState(lines, checked());
    expect(gameState.rank("Chariot")).toBe(0);
  });

  it("is the highest rank checked off", () => {
    const gameState = new GameState(lines, checked(chariot1, chariot3));
    expect(gameState.rank("Chariot")).toBe(3);
  });

  it("leaves out a later rank not checked off", () => {
    const gameState = new GameState(lines, checked(chariot1));
    expect(gameState.rank("Chariot")).toBe(1);
  });

  it("reads a two-word Arcana", () => {
    const gameState = new GameState(lines, checked(hangedMan1));
    expect(gameState.rank("Hanged Man")).toBe(1);
  });
});

describe("isUnlocked", () => {
  it("is false before rank 1 is checked off", () => {
    const gameState = new GameState(lines, checked());
    expect(gameState.isUnlocked("Chariot")).toBe(false);
  });

  it("is true once rank 1 is checked off", () => {
    const gameState = new GameState(lines, checked(chariot1));
    expect(gameState.isUnlocked("Chariot")).toBe(true);
  });
});

describe("isMaxed", () => {
  it("is false below rank 10", () => {
    const gameState = new GameState(lines, checked(chariot3));
    expect(gameState.isMaxed("Chariot")).toBe(false);
  });

  it("is true at rank 10", () => {
    const gameState = new GameState(lines, checked(chariot10));
    expect(gameState.isMaxed("Chariot")).toBe(true);
  });
});

describe("nextRankUp", () => {
  it("is the line of the next rank not checked off", () => {
    const gameState = new GameState(lines, checked(chariot1));
    expect(gameState.nextRankUp("Chariot")).toBe(chariot2);
  });

  it("is none at rank 10", () => {
    const gameState = new GameState(lines, checked(chariot10));
    expect(gameState.nextRankUp("Chariot")).toBeUndefined();
  });
});
