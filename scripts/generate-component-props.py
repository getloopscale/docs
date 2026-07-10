#!/usr/bin/env python3
"""
Parse the per-component `.d.ts` files under
`node_modules/@theokit/ui/dist/components/**` and emit
`lib/component-props.json` — a per-component list of public props with
type, required flag, default (from `@default` jsdoc), and description
(the rest of the comment block).

This is the data source for `<PropsTable name="…" />` in MDX.

History: @theokit/ui <= 0.x shipped every `interface XxxProps` inline in a
single `dist/index.d.ts`. As of 1.0.0 (the AI-exclusive pivot) `index.d.ts`
is a barrel of re-exports and each `interface XxxProps` lives next to its
component (`dist/components/<kind>/<name>/<name>.d.ts`). This script now
walks the whole `dist/` tree so it is agnostic to that layout change, and
no longer depends on a `/tmp/used.txt` allowlist — it documents every
`*Props` surface the package actually ships.

Approach:
  1. Concatenate every `.d.ts` under dist/ (minus test/ helpers) so brace
     matching + extends resolution work across files.
  2. Find every `interface XxxProps` / `type XxxProps = { … }` body via
     brace matching.
  3. For each member, split off the leading jsdoc comment (if any),
     capture `name (? )?: type`, and pull `@default` from the doc.
  4. Resolve `extends` shallowly — both `ComponentProps<typeof Foo>`
     (→ FooProps) and a bare `FooProps` in the extends clause.
  5. Map "XxxProps" → component "Xxx".

Heuristic: handles the vast majority of the surface — types that span
multi-line mapped generics fall through with a capped `type` string and
the author can hand-edit the rendered table note if needed.
"""

import json
import re
import sys
from pathlib import Path

DIST = Path(__file__).parent.parent / 'node_modules/@theokit/ui/dist'
OUT = Path(__file__).parent.parent / 'lib/component-props.json'


def load_all_dts() -> str:
    """Concatenate every shipped .d.ts (excluding test helpers)."""
    parts: list[str] = []
    for path in sorted(DIST.rglob('*.d.ts')):
        rel = path.relative_to(DIST).as_posix()
        if rel.startswith('test/'):
            continue
        parts.append(f'// ==== {rel} ====\n')
        parts.append(path.read_text())
        parts.append('\n')
    return '\n'.join(parts)


def find_interface_bodies(src: str) -> dict[str, str]:
    """Return {interface_name: raw_body_text} via brace matching.

    Also captures `type XxxProps = { … }` object-type aliases so aliased
    prop surfaces are not silently dropped.
    """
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
        # First declaration wins — component .d.ts defines its own Props.
        out.setdefault(name, src[start:i - 1])
    for m in re.finditer(r'\btype\s+(\w+)\s*=\s*\{', src):
        name = m.group(1)
        if name in out:
            continue
        start = m.end()
        depth = 1
        i = start
        while i < len(src) and depth > 0:
            if src[i] == '{':
                depth += 1
            elif src[i] == '}':
                depth -= 1
            i += 1
        out.setdefault(name, src[start:i - 1])
    return out


def split_members(body: str) -> list[str]:
    """Split the body into top-level member chunks, respecting braces and parens."""
    chunks: list[str] = []
    buf: list[str] = []
    depth = 0  # tracks {}, [], () nesting
    for line in body.split('\n'):
        stripped = line.strip()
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
    doc = ''
    decl = chunk
    jsdoc_match = re.match(r'^/\*\*([\s\S]*?)\*/\s*([\s\S]*)$', chunk)
    if jsdoc_match:
        doc = jsdoc_match.group(1)
        decl = jsdoc_match.group(2).strip()

    if not decl:
        return None

    # Drop `readonly` modifier so `readonly foo: T` still parses.
    decl = re.sub(r'^readonly\s+', '', decl)

    # Skip method signatures and index signatures — those are not React props.
    if decl.startswith('[') or '(' in decl.split(':', 1)[0]:
        return None

    m = PROP_RE.match(decl.replace('\n', ' '))
    if not m:
        return None

    name = m.group(1)
    required = m.group(2) != '?'
    raw_type = m.group(3).strip().rstrip(';,').strip()

    type_str = re.sub(r'\s+', ' ', raw_type)
    if len(type_str) > 100:
        type_str = type_str[:97] + '…'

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


def extends_clause_for(name: str, src: str) -> str:
    m = re.search(
        rf'interface\s+{re.escape(name)}\b([^{{]*)\{{',
        src,
    )
    return m.group(1) if m else ''


def parse_props_interface(
    name: str, interfaces: dict[str, str], src: str, _seen_ifaces: set | None = None
) -> list[dict]:
    """Resolve a *Props interface, expanding inherited prop interfaces shallowly."""
    _seen_ifaces = _seen_ifaces or set()
    if name in _seen_ifaces:  # guard against cyclic extends
        return []
    _seen_ifaces.add(name)

    body = interfaces.get(name, '')
    members: list[dict] = []
    seen_names: set[str] = set()

    clause = extends_clause_for(name, src)
    if clause:
        inherited_names: list[str] = []
        # `ComponentProps<typeof Foo>` → FooProps
        inherited_names += [
            f'{x}Props' for x in re.findall(r'ComponentProps<typeof (\w+)>', clause)
        ]
        # bare `FooProps` (interface-to-interface inheritance)
        inherited_names += re.findall(r'\b(\w+Props)\b', clause)
        for iface in inherited_names:
            if iface == name or iface not in interfaces:
                continue
            for ip in parse_props_interface(iface, interfaces, src, _seen_ifaces):
                if ip['name'] not in seen_names:
                    members.append(ip)
                    seen_names.add(ip['name'])

    for chunk in split_members(body):
        parsed = parse_member(chunk)
        if parsed and parsed['name'] not in seen_names:
            members.append(parsed)
            seen_names.add(parsed['name'])

    return members


def main() -> None:
    src = load_all_dts()
    interfaces = find_interface_bodies(src)

    # Every `*Props` interface the package ships is a documentable surface.
    props_ifaces = sorted(n for n in interfaces if n.endswith('Props'))

    result: dict[str, dict] = {}
    for iface in props_ifaces:
        comp = iface[: -len('Props')]
        if not comp:
            continue
        result[comp] = {'props': parse_props_interface(iface, interfaces, src)}

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False))
    total = sum(len(v['props']) for v in result.values())
    print(
        f'wrote {OUT} — {len(result)} components, {total} props', file=sys.stderr
    )


if __name__ == '__main__':
    main()
