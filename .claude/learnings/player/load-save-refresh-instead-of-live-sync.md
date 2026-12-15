# Load on open, save on change, refresh when another device saved

## The situation

The owner uses the companion on an iPad beside the game, and sometimes on an
iPhone. His progress (what he has checked off, his Personas, his settings)
is saved to his account, so both devices see it.

## What was built first

The first version, built by another agent system, synced the two devices
live and merged their changes. According to the notes handed over from that
system, it was the source of most bugs across its review rounds. The owner's
decision then: "two device sync isn't....really needed". A page refresh is
fine.

## The better answer

The page reads every saved document when it opens and saves on each change.
Every save carries a stamp. If the page sees a stamp it didn't write, another
device saved, and the page shows a bar offering Refresh instead of
overwriting. Failed reads and writes retry. (Source: commit "Replace live
two-device sync with load, save and refresh".)

## When it applies

For a single player's progress across their own devices, where they use one
at a time. Live sync earns its cost only when several people edit at once,
which a personal game companion doesn't have.
