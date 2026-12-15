# Ship only data the build reads from the sourced files

## The situation

The companion's page is one HTML file. `build.py` assembles it from a
template, the Schedule's text file, JSON files under `data/`, and a
compendium (every Persona with its stats and skills) that
`tools/build_compendium.py` builds from `data/` and from a vendored copy of
a community fusion tool's data (`vendor/aqiu384/`).

## The lesson

Every fact the page shows should come from those sourced files through the
build, so there is one place to fix it and one place its source is recorded.
A fact typed into the page template or the script is a second copy that can
drift. Record the version of any vendored data (which commit or release it
was copied from), so a later reader can tell how old it is and refresh it.

## What is known here

This lesson was recorded from an inventory of the codebase. Facts have been
moving out of the script into `data/` (see
`keep-the-data-apart-from-the-code.md`). The vendored data's version isn't recorded in the repo at the time of
writing.

## When it applies

From the first commit of the next tool: the build is the only path from a
source file to the page. It doesn't apply to text that is the tool's own
(labels, help), which has no outside source.
