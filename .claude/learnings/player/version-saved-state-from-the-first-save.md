# Version the saved state from the first save

## The situation

The companion saves the player's progress to his account: what he has
checked off on the Schedule (a day-by-day checklist) as a set of item ids,
and his marks on Personas. Their shape changes as the tool grows.

## What was built first

The first version, built by another agent system, put no version field in
the Schedule's saved state. The Persona marks carried one, `PT.v`, which
nothing ever read. Ids of items that no longer exist were kept forever.
When the save moved from live sync to load-and-save (see
`load-save-refresh-instead-of-live-sync.md`), old saves were carried over by
reading the older keys, `p3r-100-base` and `p3r-pt-base`, once to seed the
new ones, then removing them. The new keys have `v1` in their names,
`p3r-100-v1` and `p3r-pt-v1`; the data inside still has no version.

## What it costs

Nothing tells an old save from a new one. The Schedule's item ids are made
from each item's position (see
`../data/stable-ids-for-what-progress-points-at.md`), and the planned move
to ids from a formula will need to convert old saves; with no version,
the code would have to guess which kind of ids a save holds from the ids
themselves.

This was a finding from reading the code in an inventory of the first
version; no save is known to have been lost over it.

## The better answer

A version field in the saved data from the first save, read on load, so
each format change can migrate older saves explicitly. A save is the one
thing the player can't rebuild. Not built here at the time of writing.

## When it applies

Any tool that saves a player's data, from the first save.
