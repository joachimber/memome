// Venice.AI client. OpenAI-compatible chat + z-image-turbo for images.
//
// Two text models:
//  - TEXT_MODEL: qwen3-235b-a22b-instruct-2507 ($0.15/$0.75 per M) — flagship 235B
//    MoE Chinese model. Vastly better than gemma-3-27b at cypherpunk Mandarin
//    naming AND clear plain-English explanations. Used for user-facing surface:
//    child names, lore, taglines, "explain why" panels.
//  - TEXT_MODEL_CHEAP: google-gemma-3-27b-it ($0.12/$0.20) — fallback for
//    bulk / non-critical text where the difference doesn't matter.

const BASE = "https://api.venice.ai/api/v1";
const TEXT_MODEL = "qwen3-235b-a22b-instruct-2507";
const TEXT_MODEL_CHEAP = "google-gemma-3-27b-it";
const IMAGE_MODEL = "z-image-turbo";

export const VENICE_MODELS = {
  text: TEXT_MODEL,
  textCheap: TEXT_MODEL_CHEAP,
  image: IMAGE_MODEL
} as const;

function key() {
  return process.env.VENICE_API_KEY || "";
}

type ChatMsg = { role: string; content: string };

export async function veniceChat(
  messages: ChatMsg[],
  opts?: { model?: string; json?: boolean; temperature?: number; max_tokens?: number }
) {
  const k = key();
  if (!k) return null;
  const body: Record<string, unknown> = {
    model: opts?.model || TEXT_MODEL,
    messages,
    temperature: opts?.temperature ?? 0.95,
    max_completion_tokens: opts?.max_tokens ?? 600,
    venice_parameters: { include_venice_system_prompt: false }
  };
  if (opts?.json) body.response_format = { type: "json_object" };
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${k}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      console.error("[venice/chat]", res.status, await res.text().catch(() => ""));
      return null;
    }
    const j = await res.json();
    return j?.choices?.[0]?.message?.content as string | undefined;
  } catch (e) {
    console.error("[venice/chat] threw", e);
    return null;
  }
}

export async function veniceJSON<T = unknown>(
  messages: ChatMsg[],
  opts?: { model?: string; temperature?: number; max_tokens?: number }
): Promise<T | null> {
  const raw = await veniceChat(messages, { ...opts, json: true });
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    // The model may wrap JSON in fences. Strip and retry.
    const m = raw.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
    if (m) {
      try { return JSON.parse(m[1]) as T; } catch {}
    }
    return null;
  }
}

export async function veniceImage(
  prompt: string,
  opts?: { width?: number; height?: number; model?: string; negative?: string }
) {
  const k = key();
  if (!k) return null;
  try {
    const res = await fetch(`${BASE}/image/generate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${k}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: opts?.model || IMAGE_MODEL,
        prompt,
        negative_prompt: opts?.negative ?? "text, watermark, signature, low quality, blurry, deformed",
        width: opts?.width ?? 768,
        height: opts?.height ?? 768,
        steps: 8,
        return_binary: false,
        hide_watermark: true,
        format: "webp",
        safe_mode: false
      })
    });
    if (!res.ok) {
      console.error("[venice/image]", res.status, await res.text().catch(() => ""));
      return null;
    }
    const j = await res.json();
    const first = j?.images?.[0];
    if (!first) return null;
    if (typeof first === "string" && first.startsWith("http")) return first;
    return `data:image/webp;base64,${first}`;
  } catch (e) {
    console.error("[venice/image] threw", e);
    return null;
  }
}
