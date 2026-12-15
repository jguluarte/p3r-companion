# Ship only data the build reads from the sourced files

## The situation

The companion's page is one HTML file. `build.py` assembles it from a
template, the Schedule's text file, JSON files under `data/`, and a
compendium (every Persona with its stats and skills) that
`tools/build_compendium.py` builds, mostly from a vendored copy of a fan
fusion tool's data (`vendor/aqiu384/`).

## What the first version had

The first version, built by another agent system, had the same facts in
several places that didn't all reach the page:

- `data/comp/`, 22 hand-researched files with sources, which the notes
  called the compendium. The build read none of them.
- The vendored fan dataset, which the page was really built from.
- Tables hard-coded in the page's script (see
  `keep-the-data-apart-from-the-code.md`); special fusion recipes were in
  three places.

The sourced files and the vendored data differed on 5 heart items, 6
affinities, 4 skill entries and the numbers for both requests they covered,
and editing `data/comp/` changed nothing on the page. The vendored copy
recorded no version. Other files (`data/arcana_list.json`, `data/SCHEMA.md`,
two research files under `data/check/`) were read by nothing.

These were findings from reading the code in an inventory of the first
version, not from a bug he reported.

## What it costs

A fact fixed in the sourced file doesn't reach the page, and nobody can tell
which copy the page shows. Without the vendored data's version, nobody can
tell how old it is or refresh it with confidence.

## The better answer

Every fact the page shows comes through the build from one sourced file, and
vendored data records which release or commit it was copied from. Not done
yet at the time of writing. The owner kept `data/comp/` and
`data/arcana_list.json` because he wants the app to reference that kind of
data; the aim is that the page reads it, not that it goes.

## When it applies

From the first commit of the next tool: the build is the only path from a
source file to the page. It doesn't apply to text that is the tool's own
(labels, help), which has no outside source.
