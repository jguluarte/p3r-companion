# Vendored packages

## storybook-sveltekit-11.1.0.tgz

`@storybook/sveltekit` 11.1.0 with one fix: it keeps `page.data` when a story
renders again.

### Where it's from

Commit 80eb801f393, on the branch `sveltekit-11.1.0-keep-page-state` of
`github.com/jguluarte/storybook`. To build it again, in that repo:

```sh
pnpm install --frozen-lockfile
pnpm exec nx run sveltekit:compile -c production
pnpm --dir code/frameworks/sveltekit pack
```

### When it goes

Once a Storybook release has the fix, from
<https://github.com/storybookjs/storybook/pull/38545>. Then `package.json` goes
back to the released version, and this folder goes.
