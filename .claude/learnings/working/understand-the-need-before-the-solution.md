# Understand the need before the solution

Before building anything with real machinery in it (an algorithm, a sync, a
rewrite of a feature's core), find out how the owner will use it. Ask what he
does with it, what he wants to see, and what questions he brings to it. A
complex solution to a need nobody stated is the most expensive kind of
mistake: it costs the time to build, the bugs it brings, and the time to take
it back out.

His words: "understand the user's needs before implementing complex
solutions to otherwise simple problems."

## Live sync between devices

The owner uses this Persona 3 Reload companion on an iPad beside the game,
and sometimes on an iPhone. His progress is saved to his account, so both
see it.

The first version, built by Duet, a chat-based agent system, synced the two
devices live and merged their changes. By the notes handed over from it,
that sync was the source of most bugs across its review rounds. Asked, the
owner said: "two device sync isn't....really needed". A page refresh is
fine.

So the page now reads what's saved when it opens, and saves on each change.
Every save carries a stamp; if the page sees a stamp it didn't write, another
device saved, and the page offers Refresh instead of overwriting. That is a
few small pieces where there was a merge engine.

The machinery came from building without asking. He drew the wider
conclusion about which agents should do this kind of work at all; that is in
`../foundation/do-not-build-on-a-weak-foundation.md`.

## A faithful rewrite of fusion

The game lets the player fuse two Personas into a new one, and the page has
a Fuse tab: a calculator for what two Personas make, and recipes for a
Persona he wants. A refactor (PR #53, closed) rewrote the fusion rule into
its own module, faithfully: it was checked against the old code for every
ordered pair of the game's Personas, with identical results. It kept the old
interface too, where the page passed in a set of Personas to leave out
(downloadable ones he doesn't own, ones still locked).

Matching the old behaviour exactly looked like the safe target. But exact
results didn't make the code knowable, and the old shape had been carried
over without asking whether it fit how he uses the feature. His review was a
run of "What is this?" and "I don't understand what this is doing", and one
asking why the rule needs a list of Personas to leave out at all. He closed
it: "the fusion calculator feature will need a more thorough planning to
understand how I intend to use it so we can more appropriately think through
the algorithm here."

One answer he gave: what the player can get should come from the game's
state, "the full unhidden list of potentially acquirable persona", and fusion
works on that list instead of checking ownership and locks itself. "Then the
fusion stuff is only acting on things that user could make." That only
surfaces by asking how the feature is used.

## What it looks like done well

Plan the feature with him first, in conversation: what he does on that tab,
in what order, and what he expects to see. Then design for those uses. The
code can be small when it only has to serve the real need, and he can judge
it, because he knows what it's for.

## Noticing the drift

A refactor of a feature's core logic whose plan is "same results, cleaner
code": that is the moment to ask how the feature is used, or the refactor
will faithfully preserve whatever the first version guessed. Machinery for
many users or many devices in a tool one person uses. An input that exists
only to correct for something upstream (a list to leave out, a flag to skip
things), which usually means the responsibility sits in the wrong place.

## Where it stops

A pure move of code that is already understood and agreed, with no change of
shape, doesn't need a planning round; the move itself is the work.
