# Use one test runner from the start

## The situation

The first version of the companion, built by another agent system, came
with 22 probe scripts named `t.js` to `t17.js` (plus a few others) that load
the built page in jsdom and drive it, run by a small custom runner,
`tests/run.js`. Only one, `save.js`, asserted anything; the rest printed
what they found, and the runner failed a probe only on a crash, a timeout or
a page error.

## What it cost

`make test` passed while the year replay checked nothing, because of a bug
in how it read its arguments. Three probes (`t.js`, `t3.js`, `t6.js`) never
exited, since the page's once-a-minute timer kept the process alive, and
each hung until the runner's timeout. And jsdom couldn't see a real bug: the
page sticking on "Loading…" in browsers (fixed in PR #9) was found only in a
real WebKit browser.

Since then the suite has grown in layers: Playwright checks in a real
browser (`make integration-test`), then Vitest unit tests beside the source
(`make unit`). That is three runners, three ways to run tests, and no single
answer to "does it pass?".

## The better answer

Pick one runner at the start, with a full run reported as a single pass or
fail line, and tests that assert. Unit tests cover most behaviour without a
browser; a real browser is added for what needs one. The owner's view on the
split: "we shouldn't require full playwright tests for everything. We should
be able to unit test quite a bit of things, and then augment with a smoke
test, and specific things which require a full browser".

## When it applies

From the first commit of the next tool. A real-browser smoke test alongside
the unit tests is expected; the aim is one obvious way to run the suite and
one clear result.
