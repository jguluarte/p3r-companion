---
name: deploy
description: >-
  Publishes the P3 Reload companion page: builds it, runs the real-browser
  integration test, and publishes `legacy/dist/index.html` as a new version of
  the page's artifact. Run after Justin's approved PRs merge, or by hand
  ("/deploy").
---

# deploy

1. Start on an up-to-date main (`git pull --ff-only jguluarte main`), with a
   clean tree.
2. Run `make legacy-integration-test`. It builds `legacy/dist/index.html` and
   opens it in WebKit; the environment comes from direnv. If it fails, stop and
   report the failures; publish nothing.
3. Read the claude-artifacts guide's `pages` topic if not yet read this
   session.
4. Call `get_artifact` on slug `522e21df-0cd2-496e-a0b5-ca597ba11155`
   (<https://claude.ai/artifact/B9akACnz46WBuvT8Cg853i>) for the live version
   and read mode.
5. Call `publish_files` with `legacy/dist/index.html` as `index.html`, that
   slug, `base_version` set to the live version, and `shared_live` when the read
   mode isn't `owner`. It is always a new version of this artifact, never a
   new artifact. Leave `contract` out so 0.2.110 carries forward; the `db` and
   `user` capabilities carry forward too.
6. Report the new version id and the test result in one or two lines.
