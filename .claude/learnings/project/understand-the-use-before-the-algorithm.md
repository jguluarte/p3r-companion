# Understand how a feature will be used before designing its algorithm

## The situation

Persona 3 Reload lets the player fuse Personas (the creatures the hero
fights with) into new ones. The companion has a Fuse tab: a calculator for
what two Personas make, and a list of recipes for a Persona he wants. The
fusion code lived in the page's one big script, and was due to move into its
own module with unit tests.

## What was built first

A refactor rewrote the fusion rule faithfully (source: PR #53, closed). It
was checked against the old code for every ordered pair of the game's
Personas, with identical results. It split the work into classes for the
rule, one fusion, the table of all fusions, and the Arcana chart, and kept
the existing interface: the page passed in a set of Personas to leave out
(DLC the player doesn't own, Personas still locked).

Matching the old behaviour exactly looked like the safe target for a move.

## What was wrong with it

Exact results didn't make the code knowable. The owner's review is a long
run of "What is this?" and "I don't understand what this is doing", and one
asking why the rule needs a set of left-out Personas at all. He closed it:
"the fusion calculator feature will need a more thorough planning to
understand how I intend to use it so we can more appropriately think through
the algorithm here."

The old algorithm's shape had been carried over without asking whether it
fit how he uses the feature. One example he gave: what the player can get
should be answered by the game's state, "the full unhidden list of
potentially acquirable persona", so that fusion works on that list instead
of checking DLC and locks itself. "Then the fusion stuff is only acting on
things that user could make."

## The better answer, still open

Plan the feature with him first: what he does on the Fuse tab, what he wants
to see, what questions he asks it. Then design the algorithm for those uses.
That planning hasn't happened yet at the time of writing.

## Recognising it again

A refactor of a feature's core logic, where the plan is "same results,
cleaner code", is the moment to ask how the feature is used. If nobody can
say, the refactor will faithfully preserve whatever the first version
guessed. Inputs that exist only to correct for something upstream (a
left-out list, a flag to skip things) are a sign the responsibility sits in
the wrong place.

## When it doesn't apply

A pure move of code that is already understood and agreed, with no change in
shape, doesn't need a planning round; the move itself is the work.
