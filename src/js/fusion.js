export class Fusion {
  constructor({
    first,
    second,
    result,
    special = false,
    capped = false,
    guidesDiffer = false,
  }) {
    this.first = first;
    this.second = second;
    this.result = result;
    this.special = special;
    this.capped = capped;
    this.guidesDiffer = guidesDiffer;
  }
  /* only the fan data makes a DLC Persona a normal fusion result */
  get dlcResult() {
    return !this.special && this.result.k === "d";
  }
}

export class FusionTable {
  byIngredient = new Map();
  byResult = new Map();
  constructor(fusions) {
    for (const fusion of fusions) {
      this.#add(this.byIngredient, fusion.first, fusion);
      this.#add(this.byIngredient, fusion.second, fusion);
      this.#add(this.byResult, fusion.result, fusion);
    }
  }
  #add(index, persona, fusion) {
    if (!index.has(persona)) index.set(persona, []);
    index.get(persona).push(fusion);
  }
}

class ArcanaChart {
  constructor(arcana, chart) {
    this.arcana = arcana;
    this.chart = chart;
  }
  arcanaOf(first, second) {
    const row = this.chart[this.arcana.indexOf(first.a)];
    const index = row[this.arcana.indexOf(second.a)];
    return index < 0 ? null : this.arcana[index];
  }
}

/* regular Personas, and DLC Personas without a special recipe */
const isNormalResult = (persona) =>
  persona.k === "n" || (persona.k === "d" && !persona.rec);

/* Two Arcana: the chart gives the Arcana; the result is the lowest Persona of
   it at or above floor(average base level)+1. Past the highest one, the fan
   data gives the highest (not confirmed by a guide). Same Arcana: the highest
   Persona at or below average+1, never an ingredient. */
export class FusionRule {
  constructor({ arcana, chart, personas }) {
    this.personas = personas;
    this.chart = new ArcanaChart(arcana, chart);
    this.specialPairs = personas.filter(
      (persona) => persona.rec && persona.rec.length === 2,
    );
    this.normalResults = new Map(arcana.map((name) => [name, []]));
    for (const persona of personas.filter(isNormalResult))
      this.normalResults.get(persona.a).push(persona);
    for (const results of this.normalResults.values())
      results.sort((lower, higher) => lower.l - higher.l);
  }

  fuse(first, second, leftOut = new Set()) {
    if (first === second) return null;
    const result = this.specialPairs.find(
      (special) =>
        special.rec.includes(first.n) && special.rec.includes(second.n),
    );
    if (result) return new Fusion({ first, second, result, special: true });
    const arcana = this.chart.arcanaOf(first, second);
    if (!arcana) return null;
    const candidates = this.normalResults
      .get(arcana)
      .filter((persona) => !leftOut.has(persona))
      .filter((persona) => persona !== first && persona !== second);
    return first.a === second.a
      ? this.#fuseSameArcana(first, second, candidates)
      : this.#fuseAcrossArcana(first, second, candidates);
  }

  table(leftOut = new Set()) {
    const fusions = [];
    for (const [index, first] of this.personas.entries())
      for (const second of this.personas.slice(index + 1)) {
        const fusion = this.fuse(first, second, leftOut);
        if (fusion) fusions.push(fusion);
      }
    return new FusionTable(fusions);
  }

  #fuseAcrossArcana(first, second, candidates) {
    const level = Math.floor((first.l + second.l) / 2) + 1;
    const result = candidates.find((persona) => persona.l >= level);
    if (result) return new Fusion({ first, second, result });
    const highest = candidates.at(-1);
    if (!highest) return null;
    return new Fusion({ first, second, result: highest, capped: true });
  }

  #fuseSameArcana(first, second, candidates) {
    const sum = first.l + second.l;
    const result = candidates.findLast((persona) => 2 * persona.l <= sum + 2);
    if (!result) return null;
    const belowAverage = candidates.findLast((persona) => 2 * persona.l < sum);
    const atAverage = candidates.findLast(
      (persona) => persona.l <= Math.floor(sum / 2),
    );
    const guidesDiffer = belowAverage !== result || atAverage !== result;
    return new Fusion({ first, second, result, guidesDiffer });
  }
}
