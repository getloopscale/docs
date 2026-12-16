#!/usr/bin/env node
/**
 * Writes lib/component-props.json, the data of every <PropsTable name="..."/>, from the types of the
 * installed loopzero-ui, with the corrections in lib/component-props-corrections.json applied. Attributes the
 * component only passes on to the DOM are left out.
 *
 *   node scripts/generate-component-props.mjs [--check]
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "lib/component-props.json");
const pages = fs.readdirSync(path.join(root, "content"), { recursive: true }).filter((f) => f.endsWith(".mdx"));
const used = new Set(pages.flatMap((f) =>
  [...fs.readFileSync(path.join(root, "content", f), "utf8").matchAll(/<PropsTable name="([^"]+)"/g)].map((m) => m[1])));
const { exports } = JSON.parse(fs.readFileSync(path.join(root, "node_modules/loopzero-ui/package.json"), "utf8"));
const normal = (s) => s.toLowerCase().replace(/-/g, "");

// A probe next to node_modules, so that the compiler resolves the package as the site does.
const probe = path.join(root, ".props-probe.ts");
const names = [...used].sort();
const entryOf = (name) => (exports[`./${name}`] ? `loopzero-ui/${name}` : "loopzero-ui");
const code = `import type * as R from "react";
type Props<M> = { [K in keyof M]: M[K] extends R.JSXElementConstructor<infer P> ? P : never };
${names.map((n, i) => `import * as m${i} from "${entryOf(n)}"; declare const p${i}: Props<typeof m${i}>;`).join("\n")}`;
const options = {
  strict: true, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
};
const host = ts.createCompilerHost(options);
const { getSourceFile, fileExists } = host;
host.getSourceFile = (f, ...rest) => (f === probe ? ts.createSourceFile(f, code, ts.ScriptTarget.ES2023, true) : getSourceFile.call(host, f, ...rest));
host.fileExists = (f) => f === probe || fileExists.call(host, f);
const program = ts.createProgram([probe], options, host);
const checker = program.getTypeChecker();
const file = program.getSourceFile(probe);
const declared = file.statements.filter(ts.isVariableStatement).map((s) => s.declarationList.declarations[0]);

const result = {};
names.forEach((name, i) => {
  const component = checker.getTypeAtLocation(declared[i]).getProperties().find((s) => normal(s.name) === normal(name));
  if (!component) throw new Error(`${entryOf(name)} exports no component named ${name}`);
  const type = checker.getTypeOfSymbolAtLocation(component, file);
  const props = new Map();
  for (const variant of type.isUnion() ? type.types : [type]) {
    for (const prop of variant.getProperties()) {
      const declaration = prop.declarations?.[0];
      if (!declaration || !/node_modules\/loopzero-ui\//.test(declaration.getSourceFile().fileName) || props.has(prop.name)) continue;
      const tag = prop.getJsDocTags(checker).find((t) => t.name === "default" || t.name === "defaultValue");
      props.set(prop.name, {
        name: prop.name,
        type: (declaration.type?.getText() ?? checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, file))).replace(/\s+/g, " "),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        default: tag ? ts.displayPartsToString(tag.text).trim() : null,
        description: ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s+/g, " ").trim(),
      });
    }
  }
  result[component.name] = { props: [...props.values()] };
});
// Props whose JSDoc or default contradicts the published code. Each entry names the loopzero-ui issue
// that tracks the fix; drop the entry once a release corrects the prop. An entry for a prop that no
// longer exists stops the script, so stale corrections cannot linger.
const corrections = JSON.parse(fs.readFileSync(path.join(root, "lib/component-props-corrections.json"), "utf8"));
for (const [key, { issue, ...fields }] of Object.entries(corrections)) {
  const [component, prop] = key.split(".");
  const entry = result[component]?.props.find((p) => p.name === prop);
  if (!entry) throw new Error(`lib/component-props-corrections.json: ${key} matches no prop of the installed loopzero-ui (${issue})`);
  Object.assign(entry, fields);
}
const text = `${JSON.stringify(result, null, 2)}\n`;
if (process.argv.includes("--check")) {
  if (fs.readFileSync(out, "utf8") !== text) { console.log("lib/component-props.json differs from the installed loopzero-ui"); process.exitCode = 1; }
} else fs.writeFileSync(out, text);
console.log(`${names.length} components, ${Object.values(result).reduce((n, c) => n + c.props.length, 0)} props`);
