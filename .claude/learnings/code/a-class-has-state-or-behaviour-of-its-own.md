# A class is for a thing with state or behaviour of its own

## The situation

Persona 3 Reload lets the player fuse two Personas (the creatures the hero
fights with) into a new one. Every Persona belongs to an Arcana, its suit
(Fool, Magician, Chariot and so on), and a fixed chart says which Arcana two
Arcana make. Fusion takes that Arcana and picks a Persona from it by level.

## What was built first

When the fusion maths moved out of the page's big script (source: PR #53,
closed), the chart got its own class:

```js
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
```

The owner likes classes and had asked for domain objects, so wrapping each
piece of the domain in one seemed to fit.

## What was wrong with it

The chart never changes and has one question to answer. His comment: "I
think this class is really just a function and a static 2d array. When you
turn this into a class it makes me think it is an object which has
properties to it." His sketch of what it is:

```js
// load this once
const ARCANA_CHART = load_arcana_chart();

// we pass in the arcana values, not the persona it comes from
function mix_arcana(first, second):
    return ARCANA_CHART[first]?.[second] ?? null;
```

(Sketch code: it states intent, not exact JavaScript.) Note also the
argument change: the lookup takes two Arcana, not two Personas, because
that is all it needs.

## What the lesson is, and isn't

It isn't "fewer classes". He said of the same code: "I think you
overcorrected too hard on using classes. It's definitely better than your
usual functional programming style....but....still, you're not very good at
identifying the appropriate domain divisions yet." The lesson is finding the
division. A class says to a reader "this is a thing that has properties,
holds state, or behaves". When a piece is a fixed table and one lookup, a
constant and a function say what it is. When a piece is a thing in the
domain with its own data and decisions (the player's progress, a schedule
entry that orders itself), a class says that.

## Recognising it again

Ask of each class: what does an instance hold that another instance
wouldn't? If there will only ever be one, built from constant data, and it
has a single method, it is likely a function and a constant. If it has
several kinds that behave differently, or state that changes, it is likely a
class.
