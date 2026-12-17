# Screenshots on every UI PR

Every pull request that changes what the page shows carries before and after
screenshots in its description, before it's marked ready for review. The
owner reviews by what the change does, and a diff alone doesn't show him what
he'll see on his device. His words: "you need to put screenshots on your PRs.
the code is all slop until we do more work on it".

## What is done here

This Persona 3 Reload companion sits beside the game on an iPad, sometimes
an iPhone. Each UI PR shows the page before and after at the widths he uses:
the iPad's 834 pixels, and a phone-sized width. The images are uploaded to
the PR through the browser, never committed to the repo.

## Where it stops

A PR that changes nothing visible needs none. Start this with the first UI
PR of the next tool; it costs little, and it's how he judges the shape of a
change.
