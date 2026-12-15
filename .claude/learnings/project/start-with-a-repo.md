# Start with a repo up front

## The situation

The first version of the companion was built by another agent system in its
own chat channel, over two days, before this repo existed. It was brought in
afterwards: the earliest commits here add its sources in a few large steps
("Add the first combined companion sources", "Bring the sources up to the
middle review rounds", "Add today's working copy with its data and build"),
along with a handoff document, `.claude/HANDOFF.md`, describing what that
system built and was told.

## What it cost

The repo holds snapshots of that work, not its reasoning. What's known of
the early decisions comes from the handoff, and the agents here treated it as
settled fact until the owner pushed back: "all of these other sections will
hopefully not be treated as "decided fact" quite as easily as you were
treating the old handoff doc." The handoff recorded what another system did
and was told, not what he had confirmed.

No specific loss is known from starting outside a repo; the cost is that
decisions from that period can't be traced to a commit, a review or his
words.

## The lesson

Create the repo before the first line of the tool and work in it through
pull requests from the start, so every decision has a commit, a review and
the owner's words beside it. The lesson is his, from his review of the repo
notes.

## When it applies

Every new tool, including quick experiments that might become one.
