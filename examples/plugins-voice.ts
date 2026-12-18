// The voice endpoints, end to end, against a stand-in for the speech provider.
// No key and no network: the provider is a function passed as `fetchImpl`.
import {
  resolveVoiceConfig,
  handleSttRequest,
  handleTtsRequest,
  VoicePluginConfigError,
  type SttInput,
  type TtsInput,
} from "loopzero-plugin-voice";
import { VoiceControllerBase } from "loopzero-plugin-voice/server";

// 1. Without a key, the config fails when it is resolved, not on the first request.
delete process.env.OPENAI_API_KEY;
try {
  resolveVoiceConfig();
} catch (err) {
  if (!(err instanceof VoicePluginConfigError)) throw err;
  console.log(`${err.name}: ${err.message}`);
}

// 2. With keys, every default is filled in.
const config = resolveVoiceConfig({ stt: { apiKey: "sk-example-stt" }, tts: { apiKey: "sk-example-tts" } });
console.log("\nstt:", config.stt.provider, config.stt.model, config.stt.endpoint);
console.log("tts:", config.tts.provider, config.tts.model, config.tts.voice, config.tts.endpoint);

// 3. A stand-in provider: it prints what the plugin sends and answers like the real API.
let failNext = false;
async function provider(url: string | URL, init: RequestInit): Promise<Response> {
  const body = init.body instanceof FormData
    ? [...init.body.keys()].join(",")
    : String(init.body);
  console.log(`  -> ${url} ${body}`);
  if (failNext) {
    failNext = false;
    return new Response('{"error":"invalid api key"}', { status: 401 });
  }
  if (String(url).endsWith("/audio/speech")) return new Response(new Uint8Array(1024));
  return Response.json({ text: "Book a table for two at eight.", language: "english" });
}

// 4. The controller parses the multipart upload; the two seams route its calls to the stand-in.
class Voice extends VoiceControllerBase {
  protected readonly config = config;
  protected override transcribe(input: SttInput) {
    return handleSttRequest(input, this.config.stt, { fetchImpl: provider });
  }
  protected override synthesise(input: TtsInput) {
    return handleTtsRequest(input, this.config.tts, { fetchImpl: provider });
  }
}
const voice = new Voice();

async function show(label: string, response: Response) {
  const type = response.headers.get("content-type") ?? "";
  if (type.startsWith("audio/")) {
    const bytes = (await response.arrayBuffer()).byteLength;
    const voiceUsed = response.headers.get("x-voice-voice");
    console.log(`${label} ${response.status} ${type}, ${bytes} bytes, voice ${voiceUsed}`);
    return;
  }
  const json = await response.json();
  if ("durationMs" in json) json.durationMs = typeof json.durationMs;
  const error = json.error ?? json;
  if (error.message?.includes("Reference:")) error.message = error.message.replace(/Reference: \S+/, "Reference: <id>");
  console.log(`${label} ${response.status} ${JSON.stringify(json)}`);
}

function upload(fields: Record<string, Blob | string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  return new Request("http://localhost/api/voice/stt", { method: "POST", body: form });
}

console.log("\nPOST /api/voice/stt with an audio field");
await show("  <-", await voice.stt(upload({ audio: new Blob([new Uint8Array(2048)], { type: "audio/webm" }), language: "en" })));

console.log("\nPOST /api/voice/stt without one");
await show("  <-", await voice.stt(upload({ note: "no audio here" })));

console.log("\nPOST /api/voice/tts");
await show("  <-", await voice.tts({ text: "Your table is booked.", voice: "nova" }));

console.log("\nPOST /api/voice/tts with a voice the provider does not have");
await show("  <-", await voice.tts({ text: "Hello", voice: "robot" }));

console.log("\nPOST /api/voice/tts when the provider rejects the key");
failNext = true;
await show("  <-", await voice.tts({ text: "Hello" }));
