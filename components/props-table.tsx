// PropsTable — renders the typed prop surface of an loopzero-ui component.
//
// Data source: `lib/component-props.json`, generated from the package's
// types by `scripts/generate-component-props.mjs`. Re-run that
// script whenever loopzero-ui bumps to refresh the table.
//
// Usage in MDX:
//
//   <PropsTable name="button" />
//
// `name` matches the MDX file slug (kebab-case); the component looks
// it up case-insensitively, so authors don't need to remember whether
// the original export is "AgentTimeline" vs "agent-timeline".
//
// Server component: the lookup stays on the server, and `PropsTableRows` receives only the props of
// this component. The metadata of the whole library never reaches the browser.

import componentProps from '@/lib/component-props.json';
import { type PropEntry, PropsTableRows } from './props-table-rows';

type ComponentMeta = {
  props: PropEntry[];
};

const PROPS = componentProps as Record<string, ComponentMeta>;

// kebab-case → PascalCase ("agent-timeline" → "AgentTimeline")
function toPascal(slug: string): string {
  return slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

export interface PropsTableProps {
  /**
   * Component name. Accepts kebab-case ("agent-timeline"), PascalCase
   * ("AgentTimeline"), or any other casing — resolution is case-insensitive
   * via a normalized lookup.
   */
  name: string;
}

export function PropsTable({ name }: PropsTableProps) {
  // Try the literal name first, then PascalCase, then case-insensitive scan.
  let entry: ComponentMeta | undefined = PROPS[name];
  if (!entry) entry = PROPS[toPascal(name)];
  if (!entry) {
    const target = name.toLowerCase().replace(/-/g, '');
    for (const [key, value] of Object.entries(PROPS)) {
      if (key.toLowerCase() === target) {
        entry = value;
        break;
      }
    }
  }

  if (!entry) {
    return (
      <div className="border-fd-border bg-fd-muted/30 my-6 rounded-xl border px-4 py-3 text-sm text-fd-muted-foreground">
        No props metadata found for <code className="text-fd-primary">{name}</code>.
      </div>
    );
  }

  if (entry.props.length === 0) {
    return (
      <div className="border-fd-border bg-fd-muted/30 my-6 rounded-xl border px-4 py-3 text-sm text-fd-muted-foreground">
        <code className="text-fd-foreground">{toPascal(name)}</code> accepts standard
        HTML attributes only — no component-specific props.
      </div>
    );
  }

  return <PropsTableRows entries={entry.props} />;
}
