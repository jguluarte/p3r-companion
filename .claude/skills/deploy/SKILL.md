---
name: deploy
description: >-
  Publishes the P3 Reload companion page: runs the unit tests, lint and the
  smoke test, and publishes `dist/index.html` as a new version of the page's
  artifact. Run by Coder after Justin's approved PRs merge, or by hand
  ("/deploy").
---

# deploy

1. Start on up-to-date main (`git pull --ff-only jguluarte main`), with a
   clean tree. Start on an integration branch instead only when
   `.claude/CLAUDE.md`, under "Main and integration branches", says the
   published page is built from it.
2. Run `make test-unit`, `make lint` and `make test-smoke`, which builds `dist/`
   and tests that page in a real browser; the environment comes from direnv.
   If any fails, stop and report the failures; publish nothing.
3. Read the claude-artifacts guide's `pages` topic if not yet read this
   session.
4. Call `get_artifact` on slug `522e21df-0cd2-496e-a0b5-ca597ba11155`
   (<https://claude.ai/artifact/B9akACnz46WBuvT8Cg853i>) for the live version
   and read mode.
5. Call `publish_files` with `dist/index.html` alone, `as` `index.html`, that
   slug, `base_version` set to the live version, `shared_live` when the read
   mode isn't `owner`, and `mode: "replace"`. The page's scripts and styles
   are inline, so it links nothing under `_app/`, and the server refuses any
   path starting with `_`. It is always a new version of this artifact, never
   a new artifact. Leave `contract` out so 0.2.110 carries forward; the `db`
   and `user` capabilities carry forward too.
6. Report the new version id and what ran, in one or two lines.
