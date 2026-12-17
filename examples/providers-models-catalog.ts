import {
  getModelInfo,
  humanizeModelName,
  parseModelId,
  resolveModelCapabilities,
  toModelOption,
} from "loopzero-sdk/models";
import { getProviderProfile, listProviders } from "loopzero-sdk/providers";

// Everything below reads tables bundled in loopzero-sdk: no key, no network, no model call.

// 1. Split ids into provider and model name. Only the first "/" splits.
for (const id of ["openrouter/openai/gpt-4o-mini", "lm-studio/qwen2.5", "claude-sonnet-4-6"]) {
  const { provider, name } = parseModelId(id);
  console.log(`parse ${id.padEnd(30)} provider=${provider ?? "(none)"} name=${name}`);
}

// 2. Capabilities from the offline catalog. Routing prefixes are stripped first.
//    Unknown ids get conservative defaults.
console.log("");
for (const id of ["openrouter/openai/gpt-4o-mini", "claude-sonnet-4-6", "acme/house-model"]) {
  const caps = resolveModelCapabilities(id);
  console.log(
    `caps  ${id.padEnd(30)} context=${caps.maxContextTokens} output=${caps.maxOutputTokens} tools=${caps.supportsToolUse} vision=${caps.supportsVision}`,
  );
}

// 3. Price and release data. getModelInfo wants the vendor id, so strip the router prefix first.
const vendorId = parseModelId("openrouter/openai/gpt-4o-mini").name;
const info = getModelInfo(vendorId);
console.log(`\ninfo  ${vendorId} input=$${info?.cost?.input} output=$${info?.cost?.output} per 1M tokens, released ${info?.release_date}`);
console.log(`info  openrouter/openai/gpt-4o-mini -> ${JSON.stringify(getModelInfo("openrouter/openai/gpt-4o-mini"))}`);

// 4. Labels for a model picker.
console.log("\noption", JSON.stringify(toModelOption("openrouter/google/gemini-2.5-pro")));
console.log("label ", humanizeModelName("gpt-4o:free"));

// 5. The provider registry the router uses. Aliases resolve to the canonical name.
console.log(`\nproviders registered: ${listProviders().length}`);
for (const name of ["openai", "ollama", "openai-chatgpt", "lm-studio"]) {
  const p = getProviderProfile(name);
  console.log(`profile ${name.padEnd(15)} -> ${p?.name} apiMode=${p?.apiMode} auth=${p?.authType} env=${p?.envVars.join(",") || "(none)"}`);
}
