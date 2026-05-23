'use client';

/**
 * ThemeBuilder — live preview of a custom theme.
 *
 * Three color pickers (primary / accent / background) feed `defineTheme`
 * from `@getloopscale/ui`. A nested `<ThemeProvider>` re-renders the preview
 * area with the generated theme while the outer site theme keeps its
 * own `data-theme="violet-forge"`.
 *
 * The snippet below the pickers is what the consumer can copy into their
 * own codebase. It uses `hex()` so the output reads exactly like the docs.
 */
import {
  Badge,
  Button,
  Card,
  Input,
  ThemeProvider,
  builtinThemes,
  defineTheme,
  hex,
} from '@getloopscale/ui';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';

// `@getloopscale/ui` calls React.createContext at module top — same constraint
// as the broader loopscaleui-mdx bridge. Render the picker + preview on the
// client only.
function ThemeBuilderInner() {
  const [primary, setPrimary] = useState('#7C3AED');
  const [accent, setAccent] = useState('#C96442');
  const [bg, setBg] = useState('#FFFFFF');
  const [bgDark, setBgDark] = useState('#0A0A0A');
  // RFC 0007 — switcher for the 10 built-in themes. "custom" means use the
  // color-pickers; any other value renders the corresponding built-in.
  const [presetName, setPresetName] = useState<string>('custom');

  const customTheme = useMemo(
    () =>
      defineTheme({
        name: 'theme-builder-preview',
        light: {
          primary: hex(primary),
          accent: hex(accent),
          background: hex(bg),
        },
        dark: {
          primary: hex(primary),
          accent: hex(accent),
          background: hex(bgDark),
        },
      }),
    [primary, accent, bg, bgDark],
  );

  const activeTheme = useMemo(() => {
    if (presetName === 'custom') return customTheme;
    return (
      builtinThemes.find((t) => t.name === presetName) ?? customTheme
    );
  }, [presetName, customTheme]);

  const snippet = `import { defineTheme, hex } from '@getloopscale/ui';

export const myTheme = defineTheme({
  name: 'my-theme',
  light: {
    primary: hex('${primary}'),
    accent: hex('${accent}'),
    background: hex('${bg}'),
  },
  dark: {
    primary: hex('${primary}'),
    accent: hex('${accent}'),
    background: hex('${bgDark}'),
  },
});`;

  return (
    <div className="my-6 grid gap-6 rounded-xl border border-fd-border bg-fd-card p-6 lg:grid-cols-2">
      <div className="grid gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-fd-foreground">
            Or pick a built-in theme
          </span>
          <select
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className="h-9 rounded-md border border-fd-border bg-fd-background px-3 text-sm"
          >
            <option value="custom">Custom (use color pickers below)</option>
            {builtinThemes.map((t) => (
              <option key={t.name} value={t.name}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <h3 className="font-semibold text-fd-foreground">Pick your colors</h3>
        <Picker label="Primary" value={primary} onChange={setPrimary} />
        <Picker label="Accent" value={accent} onChange={setAccent} />
        <Picker label="Background (light mode)" value={bg} onChange={setBg} />
        <Picker label="Background (dark mode)" value={bgDark} onChange={setBgDark} />
        <pre className="overflow-x-auto rounded-md border border-fd-border bg-fd-muted/40 p-4 text-xs leading-relaxed">
          <code>{snippet}</code>
        </pre>
      </div>
      <div
        data-theme-scope="preview"
        className="grid gap-4 rounded-md border border-fd-border bg-fd-background p-6"
      >
        <h3 className="font-semibold text-fd-foreground">Live preview</h3>
        <ThemeProvider themes={[activeTheme]} defaultTheme={activeTheme.name}>
          <div className="grid gap-3">
            <Button>Deploy</Button>
            <Card>
              <Card.Header>
                <Card.Title>Custom theme preview</Card.Title>
                <Card.Description>
                  The colors here come from your picks.
                </Card.Description>
              </Card.Header>
              <Card.Body>
                <Input placeholder="Type something" />
              </Card.Body>
            </Card>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">Active</Badge>
              <Badge variant="accent">Beta</Badge>
              <Badge variant="success">Live</Badge>
            </div>
          </div>
        </ThemeProvider>
      </div>
    </div>
  );
}

function Picker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-sm text-fd-muted-foreground">{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded border border-fd-border bg-transparent"
          aria-label={label}
        />
        <code className="text-xs">{value.toUpperCase()}</code>
      </span>
    </label>
  );
}

export const ThemeBuilder = dynamic(() => Promise.resolve(ThemeBuilderInner), {
  ssr: false,
  loading: () => (
    <div className="my-6 rounded-xl border border-fd-border bg-fd-card p-6">
      Loading theme builder…
    </div>
  ),
});
