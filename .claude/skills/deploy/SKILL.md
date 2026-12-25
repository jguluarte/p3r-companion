---
name: deploy
description: >-
  Publishes the P3 Reload companion page: runs the unit tests, lint and the
  build, and publishes `dist/` as a new version of the page's artifact. Run by
  Coder after Justin's approved PRs merge, from the switch after phase 2, or
  by hand ("/deploy").
---

# deploy

1. Start on an up-to-date main (`git pull --ff-only jguluarte main`), with a
   clean tree.
2. Run `make unit`, `make lint` and `make build`; the environment comes from
   direnv. If any fails, stop and report the failures; publish nothing.
3. List `dist/`. The build writes `index.html` (scripts inlined),
   `_app/version.json` and one stylesheet,
   `_app/immutable/assets/style.<hash>.css`, whose hash changes with each
   build.
4. Read the claude-artifacts guide's `pages` topic if not yet read this
   session.
5. Call `get_artifact` on slug `522e21df-0cd2-496e-a0b5-ca597ba11155`
   (<https://claude.ai/artifact/B9akACnz46WBuvT8Cg853i>) for the live version
   and read mode, then `list_files` for the paths it serves.
6. Call `publish_files` with every file in `dist/`, each `as` its path under
   `dist/` (`index.html`, `_app/version.json`,
   `_app/immutable/assets/style.<hash>.css`), that slug, `base_version` set to
   the live version, `shared_live` when the read mode isn't `owner`, and
   `mode: "replace"` so the last build's stylesheet goes. It is always a new
   version of this artifact, never a new artifact. Leave `contract` out so
   0.2.110 carries forward; the `db` and `user` capabilities carry forward
   too.
7. Report the new version id and what ran, in one or two lines.

The first publish of the Svelte page replaces the old page, whose save has a
different shape. His old completed activities don't carry over: "might not
matter too much", so there is no migration. Tell him that before that
publish, and publish only on his word.
