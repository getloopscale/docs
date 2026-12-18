#!/usr/bin/env node
/**
 * Writes the API reference from the types of the installed packages, the ones npm serves.
 *
 *   node scripts/generate-reference.mjs           rewrites the pages
 *   node scripts/generate-reference.mjs --check   fails when a page differs from the installed packages
 *
 * A page that exists and whose symbol is gone is deleted. A symbol without a page is reported, and gets one
 * with --add.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const PACKAGES = [
  { name: "loopzero-sdk", route: "loopzero/reference", source: "loopzero-sdk/blob/main/packages/sdk/src" },
  { name: "loopzero-di", route: "loopzero/di/reference", source: "loopzero-di/blob/main/packages/di/src" },
  { name: "loopzero-di-agent", route: "loopzero/di-agent/reference", source: "loopzero-di/blob/main/packages/di-agent/src" },
  { name: "loopzero-orm", route: "loopzero/orm/reference", source: "loopzero-di/blob/main/packages/orm/src" },
];
const check = process.argv.includes("--check");
const add = process.argv.includes("--add");
const options = {
  strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, types: ["node"],
};
const printer = ts.createPrinter({ removeComments: true });
const GROUPS = [["class", "Classes"], ["function", "Functions"], ["interface", "Interfaces"], ["type", "Types"], ["const", "Constants"]];

/** Escapes what MDX would read as JSX or as an expression, outside code. */
function toMdx(text) {
  return text
    .split(/(```[\s\S]*?```|`[^`\n]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/[{}<]/g, (c) => `\\${c}`)))
    .join("");
}

function docOf(symbol, declarations, checker) {
  const render = (parts) =>
    typeof parts === "string" ? parts : (parts ?? []).map((p) =>
      p.kind === "linkName" || p.kind === "linkText" ? `\`${p.text.trim()}\`` : p.kind === "link" ? "" : p.text).join("");
  const own = declarations.flatMap((d) => ts.getJSDocCommentsAndTags(ts.isVariableDeclaration(d) ? d.parent.parent : d)).filter(ts.isJSDoc);
  // Several comments before a declaration: the first ones belong to the file, only the last to the symbol.
  const tags = symbol.getJsDocTags(checker);
  const last = own.at(-1);
  const summary = last ? ts.displayPartsToString(symbol.getDocumentationComment(checker)) && render(partsOf(last)) : "";
  return {
    summary: summary.trim(),
    deprecated: tags.filter((t) => t.name === "deprecated").map((t) => render(t.text).trim())[0],
    examples: tags.filter((t) => t.name === "example").map((t) => render(t.text).trim()).filter(Boolean),
  };
}

function partsOf(doc) {
  if (doc.comment === undefined) return "";
  if (typeof doc.comment === "string") return doc.comment;
  return doc.comment.map((n) =>
    n.kind === ts.SyntaxKind.JSDocText ? { kind: "text", text: n.text }
      : { kind: "linkName", text: (n.text ?? "").replace(/^\s*\|/, "").trim() || n.name?.getText() || "" });
}

/** The declaration as a reader may use it: no comments, no private members. */
function signatureOf(name, declarations) {
  const hidden = (m) => (ts.getCombinedModifierFlags(m) & ts.ModifierFlags.Private) !== 0 || (m.name && ts.isPrivateIdentifier(m.name));
  const printed = declarations.map((d) => {
    const file = d.getSourceFile();
    let node = ts.isVariableDeclaration(d) ? d.parent.parent : d;
    if (ts.isClassDeclaration(node)) {
      node = ts.factory.updateClassDeclaration(node, node.modifiers, node.name, node.typeParameters, node.heritageClauses, node.members.filter((m) => !hidden(m)));
    }
    return printer.printNode(ts.EmitHint.Unspecified, node, file).replace(/^export /, "").replace(/^declare /, "").replace(/^default /, "");
  });
  return [...new Set(printed)].join("\n\n").replace(/import\("[^"]+"\)\./g, "").replace(/ {4}/g, "  ").trim();
}

const kindOf = (d) =>
  ts.isClassDeclaration(d) ? "class" : ts.isFunctionDeclaration(d) ? "function" : ts.isInterfaceDeclaration(d) ? "interface"
    : ts.isTypeAliasDeclaration(d) ? "type" : "const";

function symbolsOf({ name, source }) {
  const dir = fs.realpathSync(path.join(root, "node_modules", name));
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  const entries = Object.keys(manifest.exports).filter((k) => !k.endsWith(".json") && !k.startsWith("./internal"))
    .map((k) => name + k.slice(1));
  const probe = path.join(root, `.reference-${name}.ts`);
  const host = ts.createCompilerHost(options);
  const read = host.getSourceFile.bind(host);
  const code = entries.map((e, i) => `import * as m${i} from "${e}";`).join("\n");
  host.getSourceFile = (file, ...rest) => (file === probe ? ts.createSourceFile(file, code, ts.ScriptTarget.ES2023, true) : read(file, ...rest));
  const exists = host.fileExists.bind(host);
  host.fileExists = (file) => file === probe || exists(file);
  const program = ts.createProgram([probe], options, host);
  const checker = program.getTypeChecker();
  const found = new Map();
  for (const statement of program.getSourceFile(probe).statements) {
    const module = checker.getSymbolAtLocation(statement.moduleSpecifier);
    if (!module) throw new Error(`${statement.moduleSpecifier.text} has no types`);
    for (const exported of checker.getExportsOfModule(module)) {
      const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const known = found.get(exported.name);
      if (known) { known.from.push(statement.moduleSpecifier.text); continue; }
      const declarations = (symbol.declarations ?? []).filter((d) => !ts.isModuleDeclaration(d) && !ts.isSourceFile(d));
      if (declarations.length === 0) continue;
      const kinds = [...new Set(declarations.map(kindOf))];
      const file = path.relative(dir, fs.realpathSync(declarations[0].getSourceFile().fileName));
      found.set(exported.name, {
        name: exported.name, version: manifest.version, package: name, from: [statement.moduleSpecifier.text],
        kind: kinds.includes("class") ? "class" : kinds.includes("function") ? "function" : kinds.includes("const") ? "const" : kinds[0],
        typeOnly: !(symbol.flags & ts.SymbolFlags.Value), signature: signatureOf(exported.name, declarations),
        // One declaration file per source file only in the packages that are not bundled.
        file: /^dist\/.*\.d\.ts$/.test(file) && !/^dist\/index\.d\.ts$/.test(file) && !/-[\w-]{8}\.d\.ts$/.test(file)
          ? file.replace(/^dist\//, "").replace(/\.d\.ts$/, ".ts") : undefined,
        source, ...docOf(symbol, declarations, checker),
      });
    }
  }
  // Two exports whose names differ only in case (evalMatchers and EvalMatchers) would share one file on a
  // case-insensitive file system, so the type-only one gets the slug <Name>-type.
  const sameName = new Map();
  for (const s of found.values()) sameName.set(s.name.toLowerCase(), (sameName.get(s.name.toLowerCase()) ?? 0) + 1);
  const slugs = new Map();
  for (const s of found.values()) {
    s.slug = sameName.get(s.name.toLowerCase()) > 1 && s.typeOnly ? `${s.name}-type` : s.name;
    const other = slugs.get(s.slug.toLowerCase());
    if (other) throw new Error(`${name}: exports ${other} and ${s.name} would share the page ${s.slug}.mdx; give one of them a slug`);
    slugs.set(s.slug.toLowerCase(), s.name);
  }
  return { version: manifest.version, symbols: new Map([...found.values()].map((s) => [s.slug, s])) };
}

const firstLine = (s) => {
  const line = s.summary.split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim();
  return line || `\`${s.name}\`, exported by ${s.package}.`;
};

function pageOf(s) {
  const out = ["---", `title: ${JSON.stringify(s.name)}`, `description: ${JSON.stringify(firstLine(s).replace(/`/g, ""))}`, "---", "", `# \`${s.name}\``, ""];
  if (s.deprecated !== undefined) out.push(`**Deprecated.** ${toMdx(s.deprecated)}`.trim(), "");
  if (s.summary) out.push(toMdx(s.summary), "");
  out.push("## Import", "", "```ts", `import ${s.typeOnly ? "type " : ""}{ ${s.name} } from "${s.from[0]}";`, "```", "");
  if (s.from.length > 1) out.push(`Also exported by ${s.from.slice(1).map((f) => `\`${f}\``).join(", ")}.`, "");
  out.push("## Signature", "", "```ts", s.signature, "```", "");
  for (const example of s.examples) {
    out.push("## Example", "", example.includes("```") ? example : `\`\`\`ts\n${example}\n\`\`\``, "");
  }
  out.push("## Kind", "", `\`${s.kind}\``, "");
  if (s.file) out.push("## Source", "", `[\`${s.file}\`](https://github.com/getloopscale/${s.source}/${s.file})`, "");
  return `${out.join("\n").trimEnd()}\n`;
}

function indexOf(pkg, version, symbols) {
  const out = ["---", "title: API reference", `description: The symbols ${pkg.name} exports, generated from its published types.`, "---", "", "# API reference", "",
    `${symbols.length} symbols, generated from the types of \`${pkg.name}\` ${version}.`, ""];
  for (const [kind, title] of GROUPS) {
    const list = symbols.filter((s) => s.kind === kind);
    if (list.length === 0) continue;
    out.push(`## ${title}`, "", ...list.map((s) => `- [\`${s.name}\`](/${pkg.route}/${s.slug})${s.summary ? `: ${toMdx(firstLine(s))}` : ""}`), "");
  }
  return `${out.join("\n").trimEnd()}\n`;
}

let differences = 0;
const write = (file, text) => {
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === text) return;
  differences++;
  if (check) console.log(`differs: ${path.relative(root, file)}`);
  else fs.writeFileSync(file, text);
};
for (const pkg of PACKAGES) {
  const { version, symbols } = symbolsOf(pkg);
  const dir = path.join(root, "content", pkg.route);
  const pages = new Set(fs.readdirSync(dir).filter((f) => f.endsWith(".mdx") && f !== "index.mdx").map((f) => f.slice(0, -4)));
  const gone = [...pages].filter((p) => !symbols.has(p));
  const missing = [...symbols.keys()].filter((n) => !pages.has(n));
  if (add) for (const n of missing) pages.add(n);
  for (const n of gone) {
    differences++;
    console.log(`${check ? "no longer exported" : "deleted, no longer exported"}: ${pkg.route}/${n}`);
    if (!check) fs.rmSync(path.join(dir, `${n}.mdx`));
    pages.delete(n);
  }
  const listed = [...pages].sort((a, b) => a.localeCompare(b, "en")).map((n) => symbols.get(n));
  for (const s of listed) write(path.join(dir, `${s.slug}.mdx`), pageOf(s));
  write(path.join(dir, "index.mdx"), indexOf(pkg, version, listed));
  const metaFile = path.join(dir, "meta.json");
  const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
  meta.description = `The symbols ${pkg.name} exports, generated from its published types.`;
  // The sidebar lists the index page only. Every page of the static export carries the whole sidebar, so one entry
  // per symbol (1224 in loopzero-sdk) made each page about 3 MB and the build about 6 GB. The index lists them all.
  meta.pages = ["index"];
  write(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
  console.log(`${pkg.name} ${version}: ${listed.length} pages${missing.length && !add ? `, ${missing.length} exports without a page` : ""}`);
}
if (check && differences > 0) process.exitCode = 1;
