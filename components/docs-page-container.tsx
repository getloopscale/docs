'use client';

import { useDocsPage } from 'fumadocs-ui/layouts/docs/page';
import type { ComponentProps, FC } from 'react';

/**
 * DocsPageContainer — custom container slot for Fumadocs `<DocsPage>`.
 *
 * Why this exists:
 *   The default Fumadocs container renders `<article id="nd-page">` with no
 *   `role="main"` and no semantic `<main>` ancestor. Lighthouse's
 *   `landmark-one-main` audit fails as a result (the only landmarks on the
 *   page are `nav` + `aside` + `footer` — no main). For an Accessibility
 *   score of 100 (the DoD target in the LoopZeroUI Component Previews plan) we
 *   need exactly one element exposed as `role="main"`.
 *
 * Approach:
 *   Reuse `useDocsPage()` to read the `full` flag and compute the same
 *   container className the Fumadocs default uses. Render an `<article>`
 *   (so Fumadocs' CSS selectors targeting `article#nd-page` still apply)
 *   with an explicit `role="main"`. Spread all incoming props so anything
 *   the DocsPage hands down (data attributes, custom className from the
 *   page) keeps working.
 *
 * Drift risk:
 *   The className string mirrors fumadocs-ui's internal layout. If
 *   fumadocs ships a redesign, this file will out-of-date silently —
 *   the visual will regress to the Tailwind defaults but the audit win
 *   stays. Run `git diff` on `node_modules/fumadocs-ui/dist/layouts/docs/page/slots/container.js`
 *   when bumping the fumadocs-ui version.
 */
const FUMADOCS_CONTAINER_CLASS =
  'flex flex-col w-full max-w-[900px] mx-auto [grid-area:main] px-4 py-6 gap-4 md:px-6 md:pt-8 xl:px-8 xl:pt-14';
const FUMADOCS_CONTAINER_FULL_CLASS = 'max-w-[1168px]';

function cn(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export const DocsPageContainer: FC<ComponentProps<'article'>> = (props) => {
  // fumadocs-ui 16.x flattened `useDocsPage()` — was `{ props: { full } }`,
  // is now `{ full, slots }`. See node_modules/fumadocs-ui/dist/layouts/docs/page/index.d.ts.
  const { full } = useDocsPage();
  return (
    <article
      id="nd-page"
      data-full={full}
      role="main"
      {...props}
      className={cn(
        FUMADOCS_CONTAINER_CLASS,
        full ? FUMADOCS_CONTAINER_FULL_CLASS : undefined,
        props.className,
      )}
    >
      {props.children}
    </article>
  );
};
