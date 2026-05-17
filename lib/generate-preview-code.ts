// Serialize `previewDefaults[name]` into a readable JSX snippet for the
// Code tab of <ComponentPreview>. Lets the doc surface match what the
// Preview tab is actually rendering — without the MDX author having to
// hand-write a `code={…}` string that mirrors the defaults map.
//
// Used by `components/component-preview.tsx` as a fallback when the
// MDX-supplied `code` is trivial (e.g. `<AgentComposer />`).

import { previewDefaults } from './preview-defaults';

const REACT_ELEMENT_MARKER = Symbol.for('react.element');
const REACT_FRAGMENT_MARKER = Symbol.for('react.fragment');
const REACT_TRANSITIONAL_MARKER = Symbol.for('react.transitional.element');

function isReactElement(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const t = (v as { $$typeof?: symbol }).$$typeof;
  return (
    t === REACT_ELEMENT_MARKER ||
    t === REACT_FRAGMENT_MARKER ||
    t === REACT_TRANSITIONAL_MARKER
  );
}

/**
 * lucide-react icons (and any `forwardRef`/`memo` component reference)
 * carry a `$$typeof` symbol or a `render`/`type` slot — same idea as a
 * React element, but as a *type* the consumer renders. Treat both the
 * same in the serializer: collapse to `/* Icon component *​/` so the
 * snippet stays readable.
 */
function isReactComponentRef(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const obj = v as Record<string, unknown>;
  return (
    typeof obj.$$typeof === 'symbol' ||
    typeof obj.render === 'function' ||
    typeof obj.type === 'function' ||
    typeof obj.displayName === 'string'
  );
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    typeof v === 'object' &&
    v !== null &&
    !Array.isArray(v) &&
    (v.constructor === Object || v.constructor === undefined)
  );
}

function serialize(value: unknown, depth = 0): string {
  if (depth > 2) return '/* …truncated */';
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (typeof value === 'function') return '() => {}';
  if (isReactElement(value)) return '/* React node */';
  if (isReactComponentRef(value)) return '/* Icon */';

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (value.length > 3) {
      const first = serialize(value[0], depth + 1);
      return `[\n    ${first},\n    /* …${value.length - 1} more */\n  ]`;
    }
    const items = value.map((v) => serialize(v, depth + 1)).join(', ');
    return `[${items}]`;
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0) return '{}';
    if (depth >= 1) {
      // Keep nested objects single-line to avoid runaway indentation.
      const parts = entries.map(
        ([k, v]) => `${k}: ${serialize(v, depth + 1)}`,
      );
      return `{ ${parts.join(', ')} }`;
    }
    const parts = entries.map(([k, v]) => `${k}: ${serialize(v, depth + 1)}`);
    return `{ ${parts.join(', ')} }`;
  }

  return '/* unknown */';
}

function toPascal(slug: string): string {
  return slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

/** True when `code` is just a bare opening/closing tag with nothing inside. */
export function isTrivialCode(code: string | undefined | null): boolean {
  if (!code) return true;
  const trimmed = code.trim();
  return (
    /^<[A-Z]\w*\s*\/>$/.test(trimmed) ||
    /^<([A-Z]\w*)\s*>\s*<\/\1>$/.test(trimmed)
  );
}

/**
 * Build a `<ComponentName … />` snippet from the previewDefaults entry
 * for `name`. Returns null when there is no fixture (caller should fall
 * back to whatever string the MDX supplied).
 *
 * `name` accepts kebab-case ("agent-timeline") or PascalCase
 * ("AgentTimeline"); resolution is case-insensitive.
 */
export function generatePreviewCode(name: string): string | null {
  // Resolve fixture by exact name → PascalCase → case-insensitive scan.
  let defaults = previewDefaults[name];
  let displayName = name;
  if (!defaults) {
    const pascal = toPascal(name);
    defaults = previewDefaults[pascal];
    displayName = pascal;
  }
  if (!defaults) {
    const target = name.toLowerCase().replace(/-/g, '');
    for (const [key, value] of Object.entries(previewDefaults)) {
      if (key.toLowerCase() === target) {
        defaults = value;
        displayName = key;
        break;
      }
    }
  }
  if (!defaults) return null;

  const renderableEntries = Object.entries(defaults).filter(([key, value]) => {
    // children gets rendered as JSX children, not as a prop
    if (key === 'children') return false;
    return !isReactElement(value);
  });

  const importLine = `import { ${displayName} } from '@getloopscale/ui';`;

  if (renderableEntries.length === 0) {
    return `${importLine}\n\n<${displayName} />`;
  }

  const propLines = renderableEntries.map(
    ([key, value]) => `  ${key}={${serialize(value)}}`,
  );

  return `${importLine}\n\n<${displayName}\n${propLines.join('\n')}\n/>`;
}
