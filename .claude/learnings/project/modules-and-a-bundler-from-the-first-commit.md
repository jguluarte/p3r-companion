# Start with ES modules and a bundler from the first commit

## The situation

The companion ships as one self-contained HTML file with no network, so all
its script has to be inside the page. The first version, built by another
agent system, met that by writing everything as one big inline script with
shared globals, plus a couple of `.js` files pasted in by marker at build
time.

## What it cost

Nothing in a single inline script can be imported by a unit test, so every
test had to drive the built page. Splitting it up later took a run of PRs:
moving the style sheet out, moving the first classes into files, a rejected
shortcut that stripped `import` and `export` with a regex (see
`../code/a-cheap-mechanism-is-not-the-real-structure.md`), and then real
modules with a bundler (sources: PRs #47 to #51). The owner had taken the
same path in an earlier game tool, dos2-skills, from one global script to
ES modules piece by piece.

## The better answer

Real ES modules from the first commit, one domain thing per file, with a
bundler that turns the entry module and its imports into one script. Here
that is esbuild, from devbox, called by `build.py`:

```python
subprocess.run(['esbuild', 'src/js/app.js', '--bundle', '--format=iife',
                '--outfile=dist/app.js'], cwd=ROOT, check=True)
```

The output can still be a single file; the bundler is what makes modules
and one-file output agree.

## When it applies

Any tool with more than a page of script. A throwaway single-purpose page
may not need it, but these companion tools grow, and retrofitting modules
into one big script is the expensive part. The step after this one is
Svelte, also from the first commit: see `svelte-from-the-first-commit.md`.
