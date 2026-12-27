# Agent guide: LoopScale docs

Read `README.md` first. It has the sections, the stack, the scripts, the rules for writing pages
and how the site is published. This file adds what an agent tends to get wrong.

- Run `pnpm types:check` and `pnpm build` before you open a pull request. CI runs the same two.
- Never invent an API. Every prop, option and signature on a page comes from the published package
  (its `.d.ts`, its source or its stories), and every code sample type checks against it.
- Do not hand edit generated files (`content/**/reference/`, `lib/component-props.json`,
  `public/llms-full.txt`). Change the generator in `scripts/` or the package, then regenerate.
- Use Fumadocs as its own docs describe it, instead of writing a custom version of something it
  already does.
- Landing copy and product hero sections can be aspirational. Reference pages are plain and
  technical.
- Logic you add to a component (an MDX component, a search adapter) comes with its tests.
- If this file or the README disagrees with the code, the code wins. Fix the text in the same pull
  request.
