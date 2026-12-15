# Lessons for the next game's tool

The owner builds companion tools for games he plays, starting with this
Persona 3 Reload page, and the next game's tool starts from this one. These
write-ups are for the agent that builds it, months from now, with no other
context: each file stands alone, says what happened here, what was tried
first, what worked better and when the lesson applies. They are judgments
with their reasons and limits, not rules to stamp everywhere.

## code

- `name-classes-for-what-the-app-is-built-around.md`: name for the player's
  world, not the file's rows and lines.
- `a-reader-helper-is-a-record-not-a-class.md`: a helper only its reader
  sees can be a private function and a plain object.
- `cut-classes-by-who-needs-them.md`: ask who needs a thing before asking if
  it's reusable.
- `one-constant-per-meaning.md`: a call site's name should say what comes
  back; no tuples read by index.
- `a-cheap-mechanism-is-not-the-real-structure.md`: a shortcut that makes
  code look structured where it runs is the wrong design.
- `a-class-has-state-or-behaviour-of-its-own.md`: a fixed table and one
  lookup are a constant and a function.
- `state-remembers.md`: a class named for state keeps it, instead of
  recomputing on every question.
- `rules-run-without-the-page.md`: game rules in modules with their own unit
  tests.

## data

- `put-the-answer-in-the-data.md`: notice whether an answer is a fact for the
  data or a rule for the code.
- `facts-are-fields-not-sentences.md`: facts other features need get fields,
  not patterns over wording.
- `keep-the-data-apart-from-the-code.md`: game facts in sourced data files,
  behaviour in code.
- `stable-ids-for-what-progress-points-at.md`: ids from a formula, never
  from position.
- `cite-every-source.md`: every fact has its sources; disagreements are
  shown.
- `one-source-of-truth-for-shipped-data.md`: the page shows only what the
  build reads from the sourced files.

## player

- `no-spoilers-by-default.md`: hide what the player hasn't reached.
- `a-lock-that-cannot-find-its-condition-stays-locked.md`: gates fail
  closed.
- `load-save-refresh-instead-of-live-sync.md`: no live sync between devices.
- `version-saved-state-from-the-first-save.md`: a save says its format.

## project

- `start-with-a-repo.md`: the repo exists before the first line.
- `modules-and-a-bundler-from-the-first-commit.md`: no single inline script
  to split later.
- `svelte-from-the-first-commit.md`: Svelte from the start, so the model and
  the view are separate.
- `one-test-runner-from-the-start.md`: one way to run the tests, one result.
- `screenshots-on-every-ui-pr.md`: before and after on every visible change.
- `understand-the-use-before-the-algorithm.md`: plan how a feature is used
  before designing its logic.
