# Version the saved state from the first save

## The situation

The companion saves the player's progress to his account under named keys.
Their shape changes as the tool grows: the move from live sync to
load-and-save (see `load-save-refresh-instead-of-live-sync.md`) changed what
was stored.

## What is done here

The keys carry a version, `p3r-100-v1` for the Schedule's check-offs and
`p3r-pt-v1` for the playthrough. When the save format changed, the older
keys (`p3r-100-base`, `p3r-pt-base`) were read once on first open to seed the
new ones, then removed, so the owner kept his progress.

## Why it matters

A save is the one thing the player can't rebuild: weeks of check-offs. A
version from the first save lets later code tell old shapes from new and
migrate them, instead of guessing from what fields happen to be present.

## When it applies

Any tool that saves a player's data, from the first save. This lesson was
recorded from an inventory of the codebase.
