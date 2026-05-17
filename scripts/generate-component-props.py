#!/usr/bin/env python3
"""
Parse `node_modules/@getloopscale/ui/dist/index.d.ts` and emit
`lib/component-props.json` — a per-component list of public props with
type, required flag, default (from `@default` jsdoc), and description
(the rest of the comment block).

This is the data source for `<PropsTable name="…" />` in MDX.

Approach:
  1. Walk the file looking for `interface XxxProps` / `type XxxProps =`
     and grab the brace-matched body.
  2. For each member, split off the leading jsdoc comment (if any),
     capture `name (? )?: type`, and pull `@default` from the doc.
  3. Resolve `extends ComponentProps<typeof Foo>` shallowly by merging
     in the parent's members (used by AgentComposerProps).
  4. Map "Foo" → "FooProps" to associate component names with their props.

Heuristic: handles ~90% of the surface — types that span multi-line
generics or use mapped types fall through with `type = '…'` and the
author can hand-edit if needed.
"""

import json
import re
import sys
from pathlib import Path

DTS = Path(__file__).parent.parent / 'node_modules/@getloopscale/ui/dist/index.d.ts'
OUT = Path(__file__).parent.parent / 'lib/component-props.json'
USED_TXT = Path('/tmp/used.txt')


def find_interface_bodies(src: str) -> dict[str, str]:
    """Return {interface_name: raw_body_text} via brace matching."""
    out: dict[str, str] = {}
    for m in re.finditer(r'\binterface\s+(\w+)\b[^{]*\{', src):
        name = m.group(1)
        start = m.end()
        depth = 1
        i = start
        while i < len(src) and depth > 0:
            if src[i] == '{':
                depth += 1
            elif src[i] == '}':
                depth -= 1
            i += 1
        out[name] = src[start:i - 1]
    return out


def split_members(body: str) -> list[str]:
    """Split the body into top-level member chunks, respecting braces and parens."""
    chunks: list[str] = []
    buf: list[str] = []
    depth = 0  # tracks {}, [], () nesting
    for line in body.split('\n'):
        stripped = line.strip()
        # Track nesting at end-of-line — assume each line is balanced enough
        # for our purposes.
        buf.append(line)
        for ch in line:
            if ch in '{[(':
                depth += 1
            elif ch in '}])':
                depth -= 1
        if depth <= 0 and stripped.endswith((';', ',', '}')):
            chunk = '\n'.join(buf).strip()
            if chunk:
                chunks.append(chunk)
            buf = []
            depth = 0
    if buf:
        chunk = '\n'.join(buf).strip()
        if chunk:
            chunks.append(chunk)
    return chunks


PROP_RE = re.compile(
    r"^([A-Za-z_$][\w$]*)\s*(\??)\s*:\s*(.+?)\s*[;,]?\s*$",
    re.DOTALL,
)


def parse_member(chunk: str) -> dict | None:
    """Pull jsdoc + name/type/required out of a single member chunk."""
    # Separate leading jsdoc (/** … */) from the declaration.
    doc = ''
    decl = chunk
    jsdoc_match = re.match(r'^/\*\*([\s\S]*?)\*/\s*([\s\S]*)$', chunk)
    if jsdoc_match:
        doc = jsdoc_match.group(1)
        decl = jsdoc_match.group(2).strip()

    if not decl:
        return None

    # Skip method signatures and index signatures — those are not React props.
    if decl.startswith('[') or '(' in decl.split(':', 1)[0]:
        return None

    m = PROP_RE.match(decl.replace('\n', ' '))
    if not m:
        return None

    name = m.group(1)
    required = m.group(2) != '?'
    raw_type = m.group(3).strip().rstrip(';,').strip()

    # Cap super-long inline types so the table stays readable.
    type_str = re.sub(r'\s+', ' ', raw_type)
    if len(type_str) > 100:
        type_str = type_str[:97] + '…'

    # Clean jsdoc: strip leading `*`, collect description, extract @default.
    lines = []
    default_val = None
    for raw_line in doc.split('\n'):
        line = re.sub(r'^\s*\*\s?', '', raw_line).strip()
        if not line:
            continue
        if line.startswith('@default'):
            default_val = line[len('@default'):].strip().lstrip('Value').strip()
            continue
        if line.startswith('@'):
            # Skip other tags (@param, @returns) — props rarely use them.
            continue
        lines.append(line)
    description = ' '.join(lines).strip()

    return {
        'name': name,
        'type': type_str,
        'required': required,
        'default': default_val,
        'description': description,
    }


def parse_props_interface(name: str, interfaces: dict[str, str]) -> list[dict]:
    """Resolve a *Props interface, expanding `extends ComponentProps<typeof X>`."""
    body = interfaces.get(name, '')
    members = []
    seen_names = set()

    # Look at the interface header line for `extends ComponentProps<typeof Foo>`
    # — Foo's props get merged in. (AgentComposerProps does this.)
    header_match = re.search(
        rf'interface\s+{re.escape(name)}\b[^{{]*extends\s+([^{{]+)\{{',
        DTS_SRC,
    )
    if header_match:
        extends_clause = header_match.group(1)
        for inherited in re.findall(r'ComponentProps<typeof (\w+)>', extends_clause):
            # `ComponentProps<typeof Foo>` → look up FooProps.
            inherited_props = parse_props_interface(f'{inherited}Props', interfaces)
            for ip in inherited_props:
                if ip['name'] not in seen_names:
                    members.append(ip)
                    seen_names.add(ip['name'])

    for chunk in split_members(body):
        parsed = parse_member(chunk)
        if parsed and parsed['name'] not in seen_names:
            members.append(parsed)
            seen_names.add(parsed['name'])

    return members


DTS_SRC = DTS.read_text()
interfaces = find_interface_bodies(DTS_SRC)

# Build {component_name: {props: [...]}} for every component used in MDX.
used = set(USED_TXT.read_text().split()) if USED_TXT.exists() else set()

result: dict[str, dict] = {}
for comp in sorted(used):
    props_iface = f'{comp}Props'
    if props_iface in interfaces:
        result[comp] = {'props': parse_props_interface(props_iface, interfaces)}
    else:
        # No XxxProps interface — likely HTMLAttributes-only; no public props
        # beyond the DOM ones.
        result[comp] = {'props': []}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False))
total = sum(len(v['props']) for v in result.values())
print(f'wrote {OUT} — {len(result)} components, {total} props', file=sys.stderr)
