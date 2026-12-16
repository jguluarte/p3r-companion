# One source of truth for shipped data

Every fact the page shows reaches it through the build, from one sourced
file. Vendored data records which release or commit it was copied from. When
the same fact lives in several places and only some reach the page, a fix to
the sourced file changes nothing, and nobody can tell which copy the player
is looking at.

## What the first version had

This Persona 3 Reload companion's page is one HTML file. [`build.py`][1]
assembles it from a template, the Schedule's text file, JSON files under
[`data/`][2], and a compendium (every Persona with its stats and skills) that
[`tools/build_compendium.py`][3] builds, mostly from a vendored copy of a fan
fusion tool's data ([`vendor/aqiu384/`][4]).

The first version had the same facts in several places that didn't all reach the
page. [`data/comp/`][5] held 22 hand-researched files with sources, which the
notes called the compendium; the build read none of them. The vendored fan data
was what the page was really built from. And some tables were hard-coded in the
page's script, with the special fusion recipes in three places (see
`../design/separation-of-concerns.md`).

The sourced files and the vendored data differed on 5 heart items, 6 affinities,
4 skill entries and the numbers for both requests they covered, and editing
`data/comp/` changed nothing on the page. The vendored copy recorded no version,
so nobody could tell how old it was or refresh it with confidence. Other files
([`data/arcana_list.json`][6], [`data/SCHEMA.md`][7], two research files under
[`data/check/`][8]) were read by nothing.

## Where it stands

Not fixed at the time of writing. The owner kept `data/comp/` and
`data/arcana_list.json` because he wants the app to reference that kind of
data: the aim is that the page reads it, not that it goes.

## Noticing the drift

A data file nothing in the build reads. A fact the page shows that you can't
trace back to a file with a source. A vendored copy with no version beside
it. A fix that "didn't take".

## Where it stops

Text that is the tool's own (labels, help) has no outside source, and lives
wherever its component does.

[1]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/build.py
[2]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/data
[3]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/tools/build_compendium.py
[4]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/vendor/aqiu384
[5]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/comp
[6]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/arcana_list.json
[7]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/SCHEMA.md
[8]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/check
