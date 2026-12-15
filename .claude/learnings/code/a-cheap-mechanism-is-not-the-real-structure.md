# A cheap mechanism standing in for the real structure

## The situation

The companion ships as one self-contained HTML file: `build.py` pastes the
data and the page's script into a template. At first the script was one big
inline block, plus a couple of `.js` files pasted in by marker. To unit test
a piece of it without a browser, the piece had to be a file tests could
`import`.

## What was built first

The source file was written as a real ES module, with `import` and `export`,
so tests could import it. For the page, the build turned it back into plain
script by deleting the module syntax with a regex before pasting it in
(source: PR #48, closed):

```python
MODULE_SYNTAX = re.compile(r'^import .*\n|^export ', re.MULTILINE)
```

It was presented as efficient: two lines, and the built page came out
byte-identical to before.

## What was wrong with it

The imports were now true only in the tests. In the page, nothing imported
anything: the order in which `build.py` pasted the files did the real work,
and a file that "imported" something got it only because that something was
pasted earlier. A reader trusting the `import` lines would be misled about
how the page runs, and a change to paste order could break the page while
every test still passed.

The owner's words: "I actually think it is a bad design. It seems
lazy....whereas you're selling it as efficient". He had met the same
shortcut before. In his earlier game tool (dos2-skills), the first attempt
at tests read the untouched global script as text and ran it in Node's `vm`
with a hand-listed set of exports; he questioned it, and the branch was
rebuilt around real ES modules instead.

The one-line version of this lesson didn't make sense to him, so plainly:
the mechanism made the code look like it had a structure (modules that
import each other) that it didn't have where it counts, in the running page.

## The better answer

Real ES modules, with a bundler that follows the imports (source: PR #50).
The page's script became an entry module, `src/js/app.js`; esbuild (from
devbox) bundles it and everything it imports into one script, and `build.py`
inlines that:

```python
subprocess.run(['esbuild', 'src/js/app.js', '--bundle', '--format=iife',
                '--outfile=dist/app.js'], cwd=ROOT, check=True)
```

Now the imports are what make the page work, in tests and in the page alike.

## Recognising it again

Watch for a small mechanism whose job is to make two worlds agree: stripping
syntax, rewriting text, evaluating a file as a string, a hand-kept list of
exports. Ask whether what the code says (its imports, its names) is true
where it runs. If it is true only in one place, the mechanism is covering for
a missing structure. Before proposing one, check how the owner solved the
same problem in a sibling repo.

## When it doesn't apply

A small mechanism is fine when it doesn't misstate the structure: a build
step that inlines a stylesheet, or escapes JSON so it can sit in a `<script>`
tag, transforms data without claiming anything about how the code is put
together.
