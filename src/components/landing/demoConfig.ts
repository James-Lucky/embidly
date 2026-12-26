import type { Message } from "../../types/types";

export type DemoProvider = "gemini" | "mistral" | "openai";

export interface DemoConfig {
  apiKey: string;
  provider: DemoProvider | "auto";
  endpoint?: string;
  isLive: boolean;
  providerLabel: string;
}

function cleanValue(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (
    lower.includes("_api_key_here") ||
    lower === "your_api_key" ||
    lower === "your_key" ||
    lower.startsWith("your_")
  ) {
    return "";
  }
  return trimmed;
}

export function getDemoConfig(): DemoConfig {
  const endpoint = cleanValue(import.meta.env.VITE_CHAT_ENDPOINT);
  if (endpoint) {
    return {
      apiKey: "",
      provider: "auto",
      endpoint,
      isLive: true,
      providerLabel: "Backend proxy",
    };
  }

  // Direct keys are for the local playground only. Omit them from production JS.
  const geminiKey = import.meta.env.DEV && cleanValue(import.meta.env.VITE_GEMINI_API_KEY);
  if (geminiKey) {
    return {
      apiKey: geminiKey,
      provider: "gemini",
      isLive: true,
      providerLabel: "Google Gemini",
    };
  }

  const mistralKey = import.meta.env.DEV && cleanValue(import.meta.env.VITE_MISTRAL_API_KEY);
  if (mistralKey) {
    return {
      apiKey: mistralKey,
      provider: "mistral",
      isLive: true,
      providerLabel: "Mistral AI",
    };
  }

  const openAiKey = import.meta.env.DEV && cleanValue(import.meta.env.VITE_OPENAI_API_KEY);
  if (openAiKey) {
    return {
      apiKey: openAiKey,
      provider: "openai",
      isLive: true,
      providerLabel: "OpenAI",
    };
  }

  return {
    apiKey: "",
    provider: "auto",
    isLive: false,
    providerLabel: "Simulated preview",
  };
}

export const DEMO_CONFIG = getDemoConfig();

export async function sendDemoRequest(
  userText: string,
  history: Message[],
  context: string
): Promise<string> {
  const cfg = DEMO_CONFIG;
  const trimmedHistory = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && !String(m.id).startsWith("preview-"))
    .slice(-6);

  if (cfg.endpoint) {
    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: userText,
        context,
        history: trimmedHistory.map((m) => ({ role: m.role, text: m.text })),
      }),
    });
    if (!res.ok) {
      throw new Error(`Endpoint returned HTTP ${res.status}`);
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("text/event-stream") && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let out = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const events = buf.split("\n\n");
        buf = events.pop() || "";
        for (const ev of events) {
          const line = ev.split("\n").find((l) => l.startsWith("data:"));
          if (!line) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) out += parsed.text;
          } catch (err) {
            if (err instanceof SyntaxError) continue;
            throw err;
          }
        }
      }
      if (!out) throw new Error("Empty SSE response.");
      return out;
    }
    const data = (await res.json()) as {
      reply?: string;
      text?: string;
      message?: string;
      content?: string;
    };
    const reply = data.reply || data.text || data.message || data.content;
    if (!reply) throw new Error("Missing reply in endpoint response.");
    return reply;
  }

  if (cfg.provider === "gemini") {
    const contents = [
      ...trimmedHistory.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      })),
      { role: "user", parts: [{ text: userText }] },
    ];
    let lastError = "";
    for (const model of ["gemini-3.8-flash", "gemini-2.5-flash"]) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: context }] },
            generationConfig: { maxOutputTokens: 350, temperature: 0.6 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
        lastError = "Empty response from Gemini.";
      } else {
        const err = await res.json().catch(() => ({}));
        lastError = err?.error?.message || `HTTP ${res.status}`;
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          throw new Error(lastError);
        }
      }
    }
    throw new Error(lastError || "Could not reach Google Gemini.");
  }

  const url =
    cfg.provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : "https://api.mistral.ai/v1/chat/completions";
  const model = cfg.provider === "openai" ? "gpt-4o-mini" : "open-mistral-7b";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: context },
        ...trimmedHistory.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.text,
        })),
        { role: "user", content: userText },
      ],
      max_tokens: 350,
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || err?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty response from provider.");
  return text;
}
