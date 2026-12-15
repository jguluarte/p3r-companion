# Put screenshots on every UI PR from the first one

## The situation

The owner reviews every change to the companion as a pull request. For a
change to what the page shows, the diff alone doesn't tell him what he'll
see on his iPad. His words: "you need to put screenshots on your PRs. the
code is all slop until we do more work on it".

## What is done here

Every PR that changes what the page shows carries before and after
screenshots in its description before it is marked ready, at the widths he
uses (the iPad's 834 wide, and a phone-sized width). They are uploaded to
the PR through the browser, never committed to the repo.

## When it applies

From the first UI PR of the next tool. A PR that changes no visible output
needs none.
