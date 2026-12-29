import { track } from "../../siteAnalytics";
import { useEffect, useRef, useState } from "react";
import ChatBot from "../chatbot/ChatBot";
import ChatBotUI from "../chatbot/ChatBotUI";
import { flotchatContext } from "../../data/flotchatContext";
import type { Message } from "../../types/types";
import { DEMO_CONFIG, sendDemoRequest } from "./demoConfig";
import Icon from "./Icons";
import CodeBlock from "./CodeBlock";

const suggestions = ["How do I install it?", "Can I use my own API?", "Which providers work?"];
const greeting = "Hi! I’m the Flotchat assistant. What would you like to know about the widget?";
const welcome: Message = { id: "preview-welcome", role: "assistant", text: greeting };

function sampleReply(text: string) {
  if (/api|endpoint|proxy|server/i.test(text)) {
    return 'Yes. Pass `endpoint="/api/chat"` to the widget. Your route can return JSON with a `reply` field or stream the answer using SSE.';
  }
  if (/provider|model|gemini|openai|mistral/i.test(text)) {
    return "You can use **OpenAI**, **Google Gemini** or **Mistral AI**. For another model, connect your own endpoint.";
  }
  if (/install|react|vite|next|npm/i.test(text)) {
    return "Run `npm install flotchat`. Import `ChatBot` and `flotchat/style.css`, then add the widget to your React layout.";
  }
  if (/logo|theme|dark|custom/i.test(text)) {
    return 'Use the `logo` prop for your own image and set `theme` to `"light"` or `"dark"`.';
  }
  return "This preview uses sample replies. Try asking how to install the widget, connect your API or change the theme.";
}

export default function PlaygroundSection() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [position, setPosition] = useState<"bottom-left" | "bottom-right">("bottom-right");
  const [title, setTitle] = useState("Flotchat");
  const [subtitle, setSubtitle] = useState("Product support");
  const [showBranding, setShowBranding] = useState(true);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const end = useRef<HTMLDivElement>(null);
  const floatingEnd = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const settings = {
    title: title.trim() || "Flotchat",
    subtitle: subtitle.trim() || "Product support",
    theme, position, showBranding, suggestions,
    brandingText: "Powered by Flotchat",
  };

  useEffect(() => {
    if (!window.IntersectionObserver) return;
    // Leave the hero and the video controls clear of the floating button.
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      section.current?.classList.toggle("show-launcher", visible.size === 0);
    });
    document.querySelectorAll(".hero-copy, .walkthrough").forEach((area) => observer.observe(area));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    for (const anchor of [end, floatingEnd]) {
      const feed = anchor.current?.parentElement;
      if (feed) feed.scrollTop = feed.scrollHeight;
    }
  }, [messages, loading, open]);

  async function send(override?: string) {
    const text = (override ?? input).trim();
    if (!text || loading) return;
    track("message");
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text }]);
    if (!override) setInput("");
    setLoading(true);
    try {
      const reply = DEMO_CONFIG.isLive
        ? await sendDemoRequest(text, messages, flotchatContext)
        : sampleReply(text);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [...prev, {
        id: `preview-err-${Date.now()}`, role: "assistant",
        text: "I couldn’t connect to the chat service. Please try again later.",
      }]);
    } finally {
      setLoading(false);
    }
  }

  const preview = { ...settings, messages, input, setInput, isLoading: loading, handleSend: send };
  const snippet = `<ChatBot
  endpoint="/api/chat"
  title={${JSON.stringify(settings.title)}}
  subtitle={${JSON.stringify(settings.subtitle)}}
  theme="${theme}"
  position="${position}"${showBranding ? "" : "\n  showBranding={false}"}
  brandingText="Powered by Flotchat"
/>`;

  return (
    <section id="playground" className="playground" data-live={DEMO_CONFIG.isLive} ref={section} aria-labelledby="playground-heading">
      <div className="section-wrap split">
        <div className="play-controls">
          <h2 className="section-title" id="playground-heading">Make it yours.</h2>
          <p>Change the look of the widget and send a message to see how it feels.</p>
          <div className="control-grid">
            <div role="group" aria-label="Theme">Theme
              <div className="switcher">
                <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>Light</button>
                <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>Dark</button>
              </div>
            </div>
            <div role="group" aria-label="Corner">Corner
              <div className="switcher">
                <button type="button" aria-pressed={position === "bottom-left"} onClick={() => setPosition("bottom-left")}>Left</button>
                <button type="button" aria-pressed={position === "bottom-right"} onClick={() => setPosition("bottom-right")}>Right</button>
              </div>
            </div>
            <label>Chat title
              <input value={title} maxLength={40} placeholder="Flotchat" onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>Subtitle
              <input value={subtitle} maxLength={56} placeholder="Product support" onChange={(e) => setSubtitle(e.target.value)} />
            </label>
          </div>
          <label className="branding-control">
            <input type="checkbox" checked={showBranding} onChange={(e) => setShowBranding(e.target.checked)} />
            Show “Powered by Flotchat”
          </label>
          <button className="solid-button" type="button" onClick={() => setOpen(true)}>
            Open floating chat <Icon name="arrow" size={18} />
          </button>
          <details className="snippet">
            <summary>View component code</summary>
            <CodeBlock title="ChatBot.jsx" code={snippet} />
          </details>
        </div>
        <div className="preview">
          <div className="preview-top">
            <span>{DEMO_CONFIG.isLive ? `Live · ${DEMO_CONFIG.providerLabel}` : "Preview · Sample replies"}</span>
            <button type="button" disabled={loading} onClick={() => { setMessages([welcome]); setInput(""); }}>Reset</button>
          </div>
          <ChatBotUI {...preview} messagesEndRef={end} isOpen inline setIsOpen={setOpen} />
        </div>
      </div>
      {DEMO_CONFIG.isLive ? (
        <ChatBot {...settings} isOpen={open} setIsOpen={setOpen} greeting={greeting}
          apiKey={DEMO_CONFIG.apiKey || undefined} provider={DEMO_CONFIG.provider}
          endpoint={DEMO_CONFIG.endpoint} context={flotchatContext} />
      ) : (
        <ChatBotUI {...preview} messagesEndRef={floatingEnd} isOpen={open} setIsOpen={setOpen}
          subtitle={settings.subtitle + " · Sample replies"} />
      )}
    </section>
  );
}
