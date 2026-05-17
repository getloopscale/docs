// PropsTable — renders the typed prop surface of an @getloopscale/ui component.
//
// Data source: `lib/component-props.json`, generated from the package's
// `index.d.ts` by `scripts/generate-component-props.py`. Re-run that
// script whenever @getloopscale/ui bumps to refresh the table.
//
// Usage in MDX:
//
//   <PropsTable name="button" />
//
// `name` matches the MDX file slug (kebab-case); the component looks
// it up case-insensitively, so authors don't need to remember whether
// the original export is "AgentTimeline" vs "agent-timeline".
//
// Server component: pure data → HTML, no client JS shipped.

import componentProps from '@/lib/component-props.json';

type PropEntry = {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string;
};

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

  return (
    <div className="border-fd-border my-6 overflow-hidden rounded-xl border">
      <table className="m-0 w-full border-collapse text-sm">
        <thead className="bg-fd-muted/40">
          <tr>
            <th className="border-fd-border border-b px-4 py-2 text-left font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
              Prop
            </th>
            <th className="border-fd-border border-b px-4 py-2 text-left font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
              Type
            </th>
            <th className="border-fd-border border-b px-4 py-2 text-left font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
              Default
            </th>
            <th className="border-fd-border border-b px-4 py-2 text-left font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {entry.props.map((p) => (
            <tr key={p.name} className="border-fd-border border-b last:border-0 align-top">
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">
                <span className="text-fd-foreground">{p.name}</span>
                {p.required ? (
                  <span className="text-fd-primary ml-1">*</span>
                ) : (
                  <span className="text-fd-muted-foreground">?</span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-fd-muted-foreground">
                {p.type}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-fd-muted-foreground">
                {p.default ?? '—'}
              </td>
              <td className="px-4 py-3 text-sm text-fd-muted-foreground">
                {p.description || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-fd-border bg-fd-muted/20 border-t px-4 py-2 text-[10px] font-mono uppercase tracking-wider text-fd-muted-foreground">
        <span className="text-fd-primary">*</span> required &middot;{' '}
        <span>?</span> optional &middot; types as declared in{' '}
        <code>@getloopscale/ui</code>
      </div>
    </div>
  );
}
