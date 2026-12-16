# One source of truth for shipped data

Every fact the page shows reaches it through the build, from one sourced
file. Vendored data records which release or commit it was copied from. When
the same fact lives in several places and only some reach the page, a fix to
the sourced file changes nothing, and nobody can tell which copy the player
is looking at.

## What the first version had

This Persona 3 Reload companion's page is one HTML file. `legacy/build.py`
assembles it from a template, the Schedule's text file, JSON files under
`legacy/data/`, and a compendium (every Persona with its stats and skills) that
`legacy/tools/build_compendium.py` builds, mostly from a vendored copy of a fan
fusion tool's data (`legacy/vendor/aqiu384/`).

The first version had the same facts in several places that didn't all reach the
page. `legacy/data/comp/` held 22 hand-researched files with sources, which the
notes called the compendium; the build read none of them. The vendored fan data
was what the page was really built from. And some tables were hard-coded in the
page's script, with the special fusion recipes in three places (see
`../design/separation-of-concerns.md`).

The sourced files and the vendored data differed on 5 heart items, 6 affinities,
4 skill entries and the numbers for both requests they covered, and editing
`legacy/data/comp/` changed nothing on the page. The vendored copy recorded no
version, so nobody could tell how old it was or refresh it with confidence.
Other files (`legacy/data/arcana_list.json`, `legacy/data/SCHEMA.md`, two
research files under `legacy/data/check/`) were read by nothing.

## Where it stands

Not fixed at the time of writing. The owner kept `legacy/data/comp/` and
`legacy/data/arcana_list.json` because he wants the app to reference that kind
of data: the aim is that the page reads it, not that it goes.

## Noticing the drift

A data file nothing in the build reads. A fact the page shows that you can't
trace back to a file with a source. A vendored copy with no version beside
it. A fix that "didn't take".

## Where it stops

Text that is the tool's own (labels, help) has no outside source, and lives
wherever its component does.
