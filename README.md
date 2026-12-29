# Flotchat

Drop-in floating AI chat widget for React, Vite, Next.js, and Create React App. Connect directly to **Mistral AI**, **Google Gemini**, or **OpenAI** during prototyping, or proxy securely through your own backend endpoint in production.

- React 18 & 19 compatible (`peerDependencies`)
- Light & dark themes (`theme="light" | "dark"`)
- Direct API key mode or backend proxy mode (`endpoint="/api/chat"`, JSON & SSE streaming)
- Scoped CSS (`.chatbot-*`) with no external runtime dependencies
- TypeScript definitions included

---

## Install

```bash
npm install flotchat
```

Or run the interactive scaffolder anytime:

```bash
npx flotchat
```

Use `--force` to overwrite previously scaffolded files:

```bash
npx flotchat --force
```

The CLI detects your framework (**Next.js**, **Vite**, or **Create React App**), TypeScript vs. JavaScript, and whether your project uses a `src/` folder. It safely creates:

1. `components/Flotchat.(tsx|jsx)` — wrapper around `<ChatBot />`
2. `data/flotchatContext.(ts|js)` — business knowledge & prompt template
3. `.env.local` — commented API key template (only if no `.env` or `.env.local` exists)

Existing files are never overwritten unless `--force` is passed.

---

## Usage

### Option 1: Direct Provider Key (Vite)

Add one key to `.env.local`:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
# or VITE_MISTRAL_API_KEY=...
# or VITE_OPENAI_API_KEY=...
```

```tsx
import { ChatBot } from "flotchat";
import "flotchat/style.css";
import myBusinessContext from "./data/flotchatContext";

export default function App() {
  return (
    <ChatBot
      apiKey={import.meta.env.VITE_GEMINI_API_KEY}
      context={myBusinessContext}
      title="Support AI"
      subtitle="Online & ready to help"
      theme="light"
      position="bottom-right"
      suggestions={[
        "What services do you offer?",
        "How can I contact support?",
      ]}
    />
  );
}
```

### Option 2: Direct Provider Key (Next.js App Router)

Add one key to `.env.local`:

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
# or NEXT_PUBLIC_MISTRAL_API_KEY=...
# or NEXT_PUBLIC_OPENAI_API_KEY=...
```

```tsx
"use client";

import { ChatBot } from "flotchat";
import "flotchat/style.css";
import myBusinessContext from "../data/flotchatContext";

export default function Flotchat() {
  return (
    <ChatBot
      apiKey={process.env.NEXT_PUBLIC_GEMINI_API_KEY}
      context={myBusinessContext}
      title="Support AI"
      subtitle="Online & ready to help"
    />
  );
}
```

### Option 3: Backend Proxy Endpoint (Recommended for Production)

Keep your API key private on your server by pointing Flotchat at your own `POST` route:

```tsx
import { ChatBot } from "flotchat";
import "flotchat/style.css";

export default function SupportWidget() {
  return (
    <ChatBot
      endpoint="/api/chat"
      title="Support AI"
      subtitle="Connected via backend proxy"
    />
  );
}
```

Flotchat sends:

```json
{
  "message": "User question",
  "context": "Your system context string",
  "history": [{ "role": "user", "text": "..." }, { "role": "assistant", "text": "..." }]
}
```

Your endpoint may respond with either:

- **JSON:** `{ "reply": "Assistant answer" }` (also accepts `text`, `message`, or `content`)
- **SSE Stream (`text/event-stream`):** `data: {"text":"chunk"}\n\n` followed by `data: {"done":true}\n\n`

Default import is also supported:

```tsx
import ChatBot from "flotchat";
import "flotchat/style.css";
```

---

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `apiKey` | `string` | `undefined` | API key for Mistral, Gemini, or OpenAI (auto-detected by prefix when `provider="auto"`). |
| `endpoint` | `string` | `undefined` | Optional backend `POST` URL (JSON or SSE). Takes precedence over `apiKey`. |
| `provider` | `"auto" \| "mistral" \| "gemini" \| "openai"` | `"auto"` | Explicitly choose the AI provider. |
| `context` | `string` | Default Flotchat context | System prompt containing your business knowledge and guardrails. |
| `title` | `string` | `"Support AI"` | Header title text. |
| `subtitle` | `string` | `"Online & ready to help"` | Header subtitle text. |
| `greeting` | `string` | Welcome text | First assistant message shown when chat opens. |
| `placeholder` | `string` | `"Ask anything..."` | Input field placeholder. |
| `logo` | `string` | `undefined` | Image URL or data URI used for both trigger button and header avatar. |
| `avatar` | `ReactNode \| string` | Flotchat message icon | Custom header avatar (image URL, text badge, or JSX). |
| `triggerIcon` | `ReactNode \| string` | Flotchat message icon | Custom floating trigger icon. |
| `suggestions` | `string[]` | Default chips | Quick prompt buttons displayed before the first exchange. |
| `position` | `"bottom-right" \| "bottom-left"` | `"bottom-right"` | Corner where the floating widget sits. |
| `theme` | `"light" \| "dark"` | `"light"` | Light or dark visual theme. |
| `showBranding` | `boolean` | `true` | Toggle the footer attribution line. |
| `brandingText` | `string` | `"Powered by Flotchat"` | Custom footer attribution text. |
| `isOpen` | `boolean` | Uncontrolled | Controlled open state. |
| `setIsOpen` | `(open: boolean) => void` | Uncontrolled | Handler for controlled open state. |

---

## License

Apache-2.0
