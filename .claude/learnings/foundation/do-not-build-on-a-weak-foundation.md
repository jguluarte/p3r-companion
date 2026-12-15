# Don't build on a weak foundation

Code you inherit gets judged before it gets extended. If its design is weak,
say so plainly, early, with examples, and when it should be rebuilt, propose
the rebuild instead of building on it. Every feature added to a weak design
carries the weakness forward, and makes the rebuild bigger when it comes.

And the foundation is built where it can be reviewed: in a repo, by code
agents working through pull requests, from the first line.

## What happened here

The first version of this Persona 3 Reload companion was built by Duet, a
chat-based agent system, in its own chat channel over two days, before this
repo existed. It was brought in afterwards as snapshots: the earliest commits
add its sources in a few large steps, along with a handoff document describing
what Duet built and was told.

The agents here then worked on it carefully and faithfully. They moved pieces
into modules, added tests, and kept every shape they found. The old rank
lookup became a progress class that still walked the whole year on every
question, and the rest stayed as it was: ids made from an item's position,
unlock conditions found by matching sentence wording, a fusion rule that
took a list of Personas to leave out. Each move preserved behaviour
exactly, which also preserved every problem.

The owner's review: "you didn't fight against it at all - you left it and
worked with it and that also persisted the problems. and these poor designs
caused you build upon them which could have easily led to some cascading
performance problems."

The handoff document got the same treatment. The agents read it as settled
decisions when it recorded what another system had done and been told. His
words: "all of these other sections will hopefully not be treated as
"decided fact" quite as easily as you were treating the old handoff doc."

On December 15, 2026, he asked whether a rebuild would be more straightforward
than fixing the old setup, and left the judgement to the agent. The answer was a
rebuild, in a new `src/` beside the old code. It should have been the agent's
question, days earlier.

## Which agents build the foundation

His conclusion about where the first version came from: "don't allow chat,
cowork, or duet agents to do this kind of work." The foundation of a tool
(its structure, its data shape, its test framework) is built by code agents
in a repo, one reviewed pull request at a time, so every decision has a
commit, a review and the owner's words beside it.

Create the repo before the first line, even for an experiment that might
become a tool. Here, decisions from the chat period can't be traced to
anything but the handoff.

## Judging what you inherit

Before the first feature, read the inherited code for its design, not its
behaviour, and write down what you find. Some questions that would have
caught this one early:

Does each kind of thing have a place: data, model, view, styles (see
`../design/separation-of-concerns.md`)? Can a rule be tested without the page
(see `write-testable-code.md`)? Does what the code says match what it does?
When a value changes, does anything know? Would the owner have designed it
this way, if asked?

When the answers are bad, tell him: what's wrong, with a real example from
the code, and what you'd do instead, including a rebuild. Then let him
decide. Working around it quietly is the one choice that's never right.

## Noticing the drift

You are building on it when a refactor's goal is "same results, cleaner
code" for logic nobody has questioned. When a test needs stubs to reach the
code. When "the old code did it this way" is the reason for a shape. When a
handoff or a notes file is quoted as a decision. And when fixes pile up
around one area as guards and special cases, which usually means the design
underneath is the problem (see
`../design/let-good-design-remove-the-problem.md`).

## Where it stops

Not every inherited flaw needs a rebuild. A weak piece that is small and
stands apart can be fixed where it is. The lesson is to judge it and say
what you found, so the choice between fixing and rebuilding is made on
purpose, by him, instead of by default.
