# Show every visual change

Make sure the owner can see every change that's visual, before it's marked
ready for review: either with before and after screenshots on the PR, or by
giving him the branch running in a browser, in his iTerm Browser pane or his
own browser. He reviews by what the change does, and a diff alone doesn't
show him what he'll see on his device. His words, first: "you need to put
screenshots on your PRs. the code is all slop until we do more work on it";
then: "screenshots aren't needed as long as I can see a browser preview".

## What is done here

This Persona 3 Reload companion sits beside the game on an iPad, sometimes
an iPhone. When he asks about a UI PR, its branch is built and served
locally, and the Browser pane in his iTerm workgroup is pointed at it; the
same server on the LAN reaches his iPad and phone. Screenshots, when used,
show the widths he plays at (the iPad's 834 pixels and a phone width), are
uploaded to the PR through the browser, and are never committed to the repo.

## Where it stops

A PR that changes nothing visible needs neither. Start this with the first
UI PR of the next tool; it costs little, and it's how he judges the shape of
a change.
