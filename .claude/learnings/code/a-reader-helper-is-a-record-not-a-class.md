# A short-lived reading helper can be a record inside its reader

## The situation

The companion's Schedule (a day-by-day checklist of the game's school year)
is read from `src/schedule.txt`, a csv-like file with one row per time slot:
`date|slot|item;item;...`, for example `4/9|M|Stay awake in class`.

## What was built first

Reading one row got its own class (source: PR #51):

```js
class Row {
  constructor(text, calendar) {
    const [date, slot, items] = text.split("|");
    const monthAndDay = date.match(/^(\d+)\/(\d+)$/);
    if (!monthAndDay) throw new UnreadableDate(date);
    if (!calendar.hasSlot(slot)) throw new UnknownSlot(slot);
    this.month = +monthAndDay[1];
    this.day = +monthAndDay[2];
    this.slot = slot;
    this.items = items.split(";").map((item) => item.trim());
    this.dateKey = calendar.dateKey(this.month, this.day);
    this.slotOrder = calendar.slotOrder(slot);
  }
}
```

A `Row` lived only while the file was read: the reader built them, sorted
them, turned each into checkable entries, and dropped them. Splitting it out
looked tidy, and each piece had one job.

## What was wrong with it

Nothing outside the reader ever saw a `Row`, yet as a top-level class it
reads as a domain object, something the app has and passes around. A reader
of the module has one more name to hold and one more place to look, for
logic that is a few lines of splitting text.

The owner's review was explicit that this is a judgment for this case, not a
rule. In his words: "this is not a universally true statement. It is true in
this case, because what it means to read and process one a line from the csv
file is simple and straightforward." And: "It's about identifying the
appropriate balance between readability, knowability, and maintainability.
And if the layers make that easier, or harder. Sometimes it might be a
tossup -- either path could be fine."

## The better answer

Here the reading class (to be called `Timeline`, see
`name-classes-for-what-the-app-is-built-around.md`) is small, so reading a
row becomes a private function of it, returning a plain object with
dot-accessible fields. A sketch of the idea, not the final code:

```js
class Timeline {
  #readRow(text) {
    const [date, slot, items] = text.split("|");
    return { date, slot, items: items.split(";").map((i) => i.trim()) };
  }
}
```

The shape (a private function, a plain object) is his, agreed and not built
yet at the time of writing. He also
named an inner class as an option, because it tells readers the helper's
scope is its owner. JavaScript makes plain objects cheap, so a full class
isn't needed for a record.

## When to recognise it, and when not

Ask, for each helper: who else ever sees it, and does a class make the code
easier or harder to read, know and maintain? A helper only its owner uses,
holding a handful of fields, is a candidate for a private function or plain
object. A helper with real behaviour of its own, or one that several parts
of the app pass around, may deserve a class. When either path reads about
the same, either is fine.
