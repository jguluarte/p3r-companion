# Keep main sacred with an integration branch

Main holds only work that meets the owner's quality bar. When agents produce
a large body of work that is good enough to use but not good enough to keep,
it goes on an integration branch: the page is published from that branch,
and the cleanup happens there in small PRs, until the whole thing is ready
for main. His words: "I am trying to keep the concept of `main` as sacred as
I can, especially with llms involved. This will be an important facet in
future projects, too. That way I can balance working with you, with
maintaining quality."

## Why it matters with agents

Agents write a lot of code fast, and much of it works before it reads well.
That leaves two bad choices. Merging it puts code below his bar on main,
where every later change builds on it. Holding it in one open PR until it's
fixed makes that PR impossible to review, and keeps him from using something
he likes. An integration branch is the third choice: he uses the work now,
and main never carries anything he hasn't accepted.

## What it looks like done well

One named branch is the integration branch, and the repo's notes say which.

The published page is built from it, so he plays with the new work while it
is being cleaned up.

Fixes land as small PRs into the integration branch, each one reviewed and
checked the same way a PR into main is.

Each spot he comments on in review is marked in the code with a FIXME or
TODO, so what is left to fix can be found by searching the branch.

It merges to main once, when he says the quality is there.

Before that merge its work is retold as intentional commits, so main's
history reads as the steps of the finished work, not the fixes it took to
get there. He reads the retold branch as one PR, and it merges as a merge
commit that keeps those commits.

His saved data survives that merge. The published page already writes saves
in the integration branch's shape, so any change to that shape carries its
migration in the same PR, and the move to main loses nothing.

## What happened here

The redesign of this Persona 3 Reload companion was one PR, #237, built from
the eighth design sketch. He liked the interface and wanted to use it, and
his review found too much to fix in one round: "The quality of this work is
not up to snuff - as such cannot merge to main. But I can't keep this single
PR open like this to get it all fixed. So....we treat it as the integration
branch. I want it deployed because, well, its interface is dope and I think
it is usable enough."

From then on the page was published from that PR's branch, the fixes from
his review went into it as their own PRs, and main stayed as it was. He
asked for one more thing: "Make sure we have something in place such that
when we roll over into main...that my saved data transitions correctly."

When he said the quality was there, an agent retold the branch as 37
intentional commits on a fresh branch from main. Each commit passed lint,
the unit tests and the build, and the finished tree was checked identical to
the integration branch's. PRs that merged into the integration branch after
that point were appended as one commit each. He read the result as a PR, and
it merged as a merge commit, d7f0af9c, keeping all 48 commits. The page is
published from main again, and his save came through the move.

## How to notice drifting

- A PR is merged to main because the work is useful, with its cleanup
  promised for later.
- One PR stays open for weeks and keeps growing as fixes pile onto it.
- He can't use work he likes until every review comment on it is closed.
- The save's shape changes on the integration branch with no migration.
- The integration branch is treated as a second main: work lands on it
  unreviewed, or nobody is closing the gap to his bar.
- The integration branch reaches main squashed into one commit, or with its
  working commits as they were.

## Where it stops

Ordinary PRs still go straight to main. The integration branch is for a body
of work too large to fix inside one review.
