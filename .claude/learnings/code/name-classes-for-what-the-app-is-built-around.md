# Name classes for what the app is built around

## The situation

The Persona 3 Reload companion is a web page the owner keeps open beside the
game. Its main tab is the Schedule: a day-by-day checklist of everything worth
doing in the in-game school year (April to March), which he checks off as he
plays. The checklist comes from a text file, `src/schedule.txt`, one row per
time slot of a day, with the slot's items separated by `;`:

```
4/9|M|Stay awake in class
4/9|DH|Story battle
4/18|E|Story event → Fool 1
```

The first column is the date, the second the time slot (`M` morning, `E`
evening, `DH` the Dark Hour, a hidden hour at midnight), the third the items.

## What was built first

When the parsing moved out of the page's one big script into its own module
(source: PR #51), the code got four classes:

```js
// one row of schedule.txt: month, day, slot, items
class Row {}
// one checkable item: id, text, day, slot, kind
class Line {}
// reads the file, builds every Row and Line
export class Schedule {}
// the slot names and the school year's dates
export class Calendar {}
```

Each name described the text file: a row is a row of the file, a line is a
line of text. It seemed reasonable because the coder was working from the
file inward, and "row" and "line" were the words in front of it.

## What was wrong with it

Nobody playing the game thinks in rows and lines. The thing the owner checks
off is an entry on his schedule, and the ordered whole is a timeline of the
year. Code named after the file reads as file handling, so a reader looking
for "where does the app decide what's next on my schedule" has to translate
every name first. The names also hid where logic belonged: once the checkable
thing is called a `Line`, it doesn't occur to anyone that it should know how
to order itself within its day.

## The better answer

His shape, agreed and not built yet at the time of writing:

```js
// loads every Schedule and keeps them in date order
class Timeline {}
// the thing he checks off; orders itself within its day
class Schedule {}
```

The row of the file is read by a private function or a plain object inside
`Timeline`, and `Calendar` goes away (see
`cut-classes-by-who-needs-them.md` and
`a-reader-helper-is-a-record-not-a-class.md`). His words: "`Line` should
really probably be named `Schedule` because the app's schedule is oriented
around these objects. It then allows this particular class to contain maybe
more of the logic surrounding what we can get from a given date, or specific
entry to take care of."

## Recognising it again

Ask "what is the app built around?" before naming anything. The answer is in
the player's words: quests, entries, map pins, recipes. If a class name could
be swapped for a file-format word (row, line, record, entry-in-the-json)
without losing meaning, it is probably named for the file.

## When it doesn't apply

Code whose job really is the file, such as a parser or a build step that
reads and writes formats, is right to use the file's words. The lesson is
about the classes the rest of the app talks to.
