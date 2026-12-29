import React, { useState, useRef, useEffect, useMemo } from "react";
import ChatBotUI from "./ChatBotUI";
import type { Message } from "../../types/types";
import { flotchatContext as defaultContext } from "../../data/flotchatContext";

export interface ChatBotProps {
  /** Optional API key for Mistral, Gemini, or OpenAI */
  apiKey?: string;
  /** Optional backend endpoint URL (POST) for proxying AI calls without exposing keys in the browser. Supports JSON or SSE responses. */
  endpoint?: string;
  /** AI provider: 'auto' | 'mistral' | 'gemini' | 'openai' */
  provider?: "auto" | "mistral" | "gemini" | "openai";
  /** Custom business or website context for the AI to follow */
  context?: string;
  /** Chat header title */
  title?: string;
  /** Chat header subtitle */
  subtitle?: string;
  /** Initial welcome message */
  greeting?: string;
  /** Input placeholder text */
  placeholder?: string;
  /** Logo image URL or data URI used for both trigger button and header */
  logo?: string;
  /** Custom header avatar (image URL, text badge, or React element) */
  avatar?: React.ReactNode | string;
  /** Custom floating trigger icon (image URL or React element) */
  triggerIcon?: React.ReactNode | string;
  /** Array of prompt chips */
  suggestions?: string[];
  /** Whether to show the branding footer under chat input (defaults to true) */
  showBranding?: boolean;
  /** Custom branding text (defaults to 'Powered by Flotchat') */
  brandingText?: string;
  /** Floating trigger position */
  position?: "bottom-right" | "bottom-left";
  /** Color theme */
  theme?: "light" | "dark";
  /** Controlled open state */
  isOpen?: boolean;
  /** Controlled open state dispatcher */
  setIsOpen?: (open: boolean) => void;
}

type ResolvedProvider = "mistral" | "gemini" | "openai";

const CONCISE_INSTRUCTION = `
IMPORTANT RESPONSE CONSTRAINTS:
- Keep all answers concise, friendly, and directly helpful (maximum 2-3 short sentences or clean bullet points).
- Do not output unsolicited trivia, fun facts, or internal model architecture details unless specifically requested.
- Focus strictly on answering the visitor's query clearly and politely.
`;

function isPlaceholderKey(value?: string): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.includes("_api_key_here") ||
    lower === "your_api_key" ||
    lower === "your_key" ||
    lower === "replace_me" ||
    lower.startsWith("your_")
  );
}

function detectProviderFromKey(key: string): ResolvedProvider {
  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-")) return "openai";
  if (key.startsWith("mstrl_")) return "mistral";
  return "mistral";
}

function formatReadableError(err: unknown, providerLabel: string): string {
  const raw = err instanceof Error ? err.message : "";
  const lower = raw.toLowerCase();

  if (lower.includes("401") || lower.includes("unauthorized") || lower.includes("invalid api key") || lower.includes("api_key_invalid")) {
    return `Authentication failed for ${providerLabel}. Please verify your API key is valid and active.`;
  }
  if (lower.includes("403") || lower.includes("forbidden") || lower.includes("permission")) {
    return `${providerLabel} rejected this request (403). Check your API key permissions or domain restrictions.`;
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("rate limit")) {
    return `${providerLabel} rate limit or quota was reached. Please wait a moment and try again.`;
  }
  if (raw) {
    return `Could not reach ${providerLabel}: ${raw}`;
  }
  return `I am having trouble connecting to ${providerLabel} right now. Please check your connection or configuration.`;
}

export default function ChatBot({
  apiKey: propApiKey,
  endpoint,
  provider: propProvider = "auto",
  context: propContext,
  title = "Support AI",
  subtitle = "Online & ready to help",
  greeting = "Hello! How can I help you today? Feel free to ask any questions about our website or services.",
  placeholder = "Ask anything...",
  logo,
  avatar,
  triggerIcon,
  suggestions,
  showBranding = true,
  brandingText = "Powered by Flotchat",
  position = "bottom-right",
  theme = "light",
  isOpen: controlledIsOpen,
  setIsOpen: controlledSetIsOpen,
}: ChatBotProps = {}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (next: boolean) => {
    if (isControlled) {
      controlledSetIsOpen?.(next);
    } else {
      setInternalIsOpen(next);
    }
  };

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Derive full message list cleanly so dynamic greeting updates never trigger extra effect renders
  const messages = useMemo<Message[]>(
    () => [
      { id: "welcome-1", role: "assistant", text: greeting },
      ...conversation,
    ],
    [greeting, conversation]
  );

  const activeContext = propContext || defaultContext;
  const effectiveContext = `${activeContext}\n\n${CONCISE_INSTRUCTION}`;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  const getResolvedKeyInfo = (): {
    key: string;
    provider: ResolvedProvider;
  } => {
    // 1. Explicit prop apiKey (recommended for Vite/Next.js)
    if (propApiKey && !isPlaceholderKey(propApiKey)) {
      const resolvedProvider: ResolvedProvider =
        propProvider !== "auto" ? propProvider : detectProviderFromKey(propApiKey);
      return { key: propApiKey.trim(), provider: resolvedProvider };
    }

    // 2. Fallback check against runtime process.env (Node / SSR / CRA environments)
    try {
      const g =
        typeof globalThis !== "undefined"
          ? (globalThis as unknown as Record<string, unknown>)
          : undefined;
      const proc = g?.process as
        | { env?: Record<string, string | undefined> }
        | undefined;
      if (proc?.env) {
        const candidates: Array<{ value?: string; provider: ResolvedProvider }> = [
          { value: proc.env.NEXT_PUBLIC_MISTRAL_API_KEY, provider: "mistral" },
          { value: proc.env.VITE_MISTRAL_API_KEY, provider: "mistral" },
          { value: proc.env.REACT_APP_MISTRAL_API_KEY, provider: "mistral" },
          { value: proc.env.MISTRAL_API_KEY, provider: "mistral" },
          { value: proc.env.NEXT_PUBLIC_GEMINI_API_KEY, provider: "gemini" },
          { value: proc.env.VITE_GEMINI_API_KEY, provider: "gemini" },
          { value: proc.env.REACT_APP_GEMINI_API_KEY, provider: "gemini" },
          { value: proc.env.GEMINI_API_KEY, provider: "gemini" },
          { value: proc.env.NEXT_PUBLIC_OPENAI_API_KEY, provider: "openai" },
          { value: proc.env.VITE_OPENAI_API_KEY, provider: "openai" },
          { value: proc.env.REACT_APP_OPENAI_API_KEY, provider: "openai" },
          { value: proc.env.OPENAI_API_KEY, provider: "openai" },
        ];

        for (const candidate of candidates) {
          if (candidate.value && !isPlaceholderKey(candidate.value)) {
            return {
              key: candidate.value.trim(),
              provider: propProvider !== "auto" ? propProvider : candidate.provider,
            };
          }
        }
      }
    } catch {
      // ignore unavailable globalThis.process
    }

    return {
      key: "",
      provider: propProvider !== "auto" ? propProvider : "mistral",
    };
  };

  // Optional custom backend endpoint (supports JSON and SSE streaming)
  const callCustomEndpoint = async (
    targetUrl: string,
    userText: string,
    history: Message[],
    streamMessageId: string
  ): Promise<void> => {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userText,
        context: activeContext,
        history: history
          .filter((m) => (m.role === "user" || m.role === "assistant") && !String(m.id).startsWith("error-"))
          .slice(-6)
          .map((m) => ({ role: m.role, text: m.text })),
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const msg =
        (errData as { error?: string; message?: string })?.error ||
        (errData as { error?: string; message?: string })?.message ||
        `HTTP ${response.status}`;
      throw new Error(msg);
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/event-stream") && response.body) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          const line = event
            .split("\n")
            .find((entry) => entry.startsWith("data:"));
          if (!line) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload) as {
              text?: string;
              error?: string;
              done?: boolean;
            };
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulated += parsed.text;
              setConversation((prev) => {
                const exists = prev.some((m) => m.id === streamMessageId);
                if (exists) {
                  return prev.map((m) =>
                    m.id === streamMessageId ? { ...m, text: accumulated } : m
                  );
                }
                return [
                  ...prev,
                  { id: streamMessageId, role: "assistant", text: accumulated },
                ];
              });
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) continue;
            throw parseErr;
          }
        }
      }

      if (!accumulated) {
        throw new Error("Empty stream response received from endpoint.");
      }
      return;
    }

    const data = (await response.json().catch(() => ({}))) as {
      reply?: string;
      text?: string;
      message?: string;
      content?: string;
    };
    const reply = data.reply || data.text || data.message || data.content;
    if (!reply) {
      throw new Error("Endpoint response did not include reply, text, or message.");
    }
    setConversation((prev) => [
      ...prev,
      { id: streamMessageId, role: "assistant", text: reply },
    ]);
  };

  // 1. Direct Mistral AI API call
  const callMistralDirectly = async (
    userText: string,
    history: Message[],
    key: string
  ): Promise<string> => {
    const mistralMessages = [
      { role: "system", content: effectiveContext },
      ...history.slice(-6).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      })),
      { role: "user", content: userText },
    ];

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "open-mistral-7b",
        messages: mistralMessages,
        max_tokens: 350,
        temperature: 0.6,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content;
      throw new Error("Empty response from Mistral AI.");
    }

    const errData = (await response.json().catch(() => ({}))) as {
      message?: string;
      detail?: string;
      error?: { message?: string };
    };
    throw new Error(
      errData.message ||
        errData.detail ||
        errData.error?.message ||
        `HTTP ${response.status}`
    );
  };

  // 2. Direct OpenAI API call
  const callOpenAIDirectly = async (
    userText: string,
    history: Message[],
    key: string
  ): Promise<string> => {
    const openAiMessages = [
      { role: "system", content: effectiveContext },
      ...history.slice(-6).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      })),
      { role: "user", content: userText },
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: openAiMessages,
        max_tokens: 350,
        temperature: 0.6,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content;
      throw new Error("Empty response from OpenAI.");
    }

    const errData = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(errData.error?.message || `HTTP ${response.status}`);
  };

  // 3. Direct Google Gemini API call
  const callGeminiDirectly = async (
    userText: string,
    history: Message[],
    key: string
  ): Promise<string> => {
    const contents = [
      ...history.slice(-6).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      })),
      {
        role: "user",
        parts: [{ text: userText }],
      },
    ];

    const models = ["gemini-3.8-flash", "gemini-2.5-flash"];
    let lastError: Error | null = null;

    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents,
              systemInstruction: {
                parts: [{ text: effectiveContext }],
              },
              generationConfig: {
                maxOutputTokens: 350,
                temperature: 0.6,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (replyText) {
            return replyText;
          }
          lastError = new Error("Empty response from Gemini.");
          continue;
        }

        const errData = (await response.json().catch(() => ({}))) as {
          error?: { message?: string; status?: string };
        };
        const msg =
          errData.error?.message ||
          `HTTP ${response.status}`;
        lastError = new Error(`${response.status} ${msg}`);

        // Do not retry on authentication / invalid-key errors
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          throw lastError;
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        const lower = lastError.message.toLowerCase();
        if (lower.startsWith("400") || lower.startsWith("401") || lower.startsWith("403")) {
          throw lastError;
        }
      }
    }

    throw lastError || new Error("Failed to receive a response from Gemini.");
  };

  const handleSend = async (overrideText?: string) => {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend || isLoading) return;

    const historySnapshot = conversation.filter(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        !String(m.id).startsWith("error-")
    );

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
    };

    setConversation((prev) => [...prev, userMessage]);
    if (!overrideText) {
      setInput("");
    }
    setIsLoading(true);

    // Priority 1: Custom backend proxy endpoint
    if (endpoint) {
      const streamId = `assistant-${Date.now()}`;
      try {
        await callCustomEndpoint(endpoint, textToSend, historySnapshot, streamId);
      } catch (error) {
        console.error("Flotchat endpoint error:", error);
        setConversation((prev) => {
          const filtered = prev.filter((m) => m.id !== streamId);
          return [
            ...filtered,
            {
              id: `error-${Date.now()}`,
              role: "assistant",
              text: formatReadableError(error, "the chat endpoint"),
            },
          ];
        });
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Priority 2: Direct AI provider call
    const { key, provider } = getResolvedKeyInfo();

    if (!key) {
      setTimeout(() => {
        setConversation((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            text: "No API key is configured for this demo widget.\n\nPass an API key from your `.env.local` file:\n```env\n# Vite\nVITE_GEMINI_API_KEY=...\n# Next.js\nNEXT_PUBLIC_GEMINI_API_KEY=...\n```\nOr connect a backend proxy for production:\n```tsx\n<ChatBot endpoint=\"/api/chat\" />\n```",
          },
        ]);
        setIsLoading(false);
      }, 280);
      return;
    }

    const providerLabel =
      provider === "gemini"
        ? "Google Gemini"
        : provider === "openai"
          ? "OpenAI"
          : "Mistral AI";

    try {
      let aiReply = "";
      if (provider === "mistral") {
        aiReply = await callMistralDirectly(textToSend, historySnapshot, key);
      } else if (provider === "openai") {
        aiReply = await callOpenAIDirectly(textToSend, historySnapshot, key);
      } else {
        aiReply = await callGeminiDirectly(textToSend, historySnapshot, key);
      }

      setConversation((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: aiReply,
        },
      ]);
    } catch (error) {
      console.error(`${provider} API error:`, error);
      setConversation((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text: formatReadableError(error, providerLabel),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatBotUI
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      messages={messages}
      input={input}
      setInput={setInput}
      isLoading={isLoading}
      handleSend={handleSend}
      messagesEndRef={messagesEndRef}
      title={title}
      subtitle={subtitle}
      suggestions={suggestions}
      position={position}
      theme={theme}
      logo={logo}
      avatar={avatar}
      triggerIcon={triggerIcon}
      placeholder={placeholder}
      showBranding={showBranding}
      brandingText={brandingText}
    />
  );
}
