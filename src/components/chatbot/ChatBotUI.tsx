import React, { useEffect, useRef } from "react";
import type { Message } from "../../types/types";
import FlotMark from "./FlotMark";
import "./chatbot.css";

export interface ChatBotUIProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  messages: Message[];
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  handleSend: (overrideText?: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  title?: string;
  subtitle?: string;
  suggestions?: string[];
  position?: "bottom-right" | "bottom-left";
  theme?: "light" | "dark";
  /** Render the chat window inline (useful for embedded previews) instead of position: fixed */
  inline?: boolean;
  /** Logo URL or data URL used for both outside trigger and inside avatar */
  logo?: string;
  /** Custom header avatar (image URL, text, or React element) */
  avatar?: React.ReactNode | string;
  /** Custom floating button icon (image URL or React element) */
  triggerIcon?: React.ReactNode | string;
  /** Input placeholder text */
  placeholder?: string;
  /** Whether to show the branding below input (defaults to true) */
  showBranding?: boolean;
  /** Custom branding text (defaults to 'Powered by Flotchat') */
  brandingText?: string;
}

const DEFAULT_SUGGESTIONS = [
  "How do I add you via npm?",
  "What is Flotchat?",
  "Show me an example React integration",
];

function parseInline(str: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key++} className="chatbot-bold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code key={key++} className="chatbot-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < str.length) {
    parts.push(str.substring(lastIndex));
  }

  return parts.length > 0 ? parts : [str];
}

// Format Markdown text (fenced code blocks, bold, italic, inline code, bullets, line breaks)
function formatMessageContent(text: string): React.ReactNode {
  if (!text) return null;

  const segments = text.split(/(```[\s\S]*?```)/g);
  const nodes: React.ReactNode[] = [];

  segments.forEach((segment, segIdx) => {
    if (!segment) return;

    if (segment.startsWith("```") && segment.endsWith("```")) {
      const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, "").trimEnd();
      nodes.push(
        <pre key={`code-${segIdx}`} className="chatbot-code-block">
          <code>{inner}</code>
        </pre>
      );
      return;
    }

    const lines = segment.split("\n");
    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      const isBullet =
        trimmed.startsWith("• ") ||
        trimmed.startsWith("- ") ||
        trimmed.startsWith("* ");
      const content = isBullet ? trimmed.replace(/^[•\-*]\s+/, "") : line;
      const key = `${segIdx}-${lineIdx}`;

      if (isBullet) {
        nodes.push(
          <div key={key} className="chatbot-bullet-line">
            <span className="chatbot-bullet-dot">•</span>
            <span>{parseInline(content)}</span>
          </div>
        );
      } else if (!trimmed) {
        // Avoid stacked empty spacing directly beside fenced code blocks
        if (lineIdx > 0 && lineIdx < lines.length - 1) {
          nodes.push(<div key={key} className="chatbot-empty-line" />);
        }
      } else {
        nodes.push(
          <div key={key} className="chatbot-text-line">
            {parseInline(line)}
          </div>
        );
      }
    });
  });

  return nodes;
}

const ChatBotUI: React.FC<ChatBotUIProps> = ({
  isOpen,
  setIsOpen,
  messages,
  input,
  setInput,
  isLoading,
  handleSend,
  messagesEndRef,
  title = "Flotchat Assistant",
  subtitle = "Ready to explore & create",
  suggestions = DEFAULT_SUGGESTIONS,
  position = "bottom-right",
  theme = "light",
  inline = false,
  logo,
  avatar,
  triggerIcon,
  placeholder = "Ask anything...",
  showBranding = true,
  brandingText = "Powered by Flotchat",
}) => {
  const isLeft = position === "bottom-left";
  const isDark = theme === "dark";
  const inputRef = useRef<HTMLInputElement>(null);

  // Close floating dialog on Escape and focus input smoothly on desktop devices
  useEffect(() => {
    if (!isOpen || inline) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const isFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: fine)")?.matches;
    if (isFinePointer) {
      const raf = requestAnimationFrame(() => inputRef.current?.focus());
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, inline, setIsOpen]);

  const themeClass = isDark ? "chatbot-dark" : "";

  const renderTriggerContent = () => {
    const icon = triggerIcon || logo;
    if (!icon) {
      return <FlotMark onDark />;
    }
    if (typeof icon === "string") {
      return (
        <img
          src={icon}
          alt={title || "Open chat"}
          className="chatbot-trigger-img"
        />
      );
    }
    return icon;
  };

  const renderAvatarContent = () => {
    const av = avatar || logo;
    if (!av) {
      return (
        <div className="chatbot-avatar chatbot-avatar-mark">
          <FlotMark onDark={isDark} />
        </div>
      );
    }
    if (typeof av === "string") {
      const isImgUrl =
        av.includes("/") ||
        av.includes(".") ||
        av.startsWith("data:") ||
        av.startsWith("blob:");
      if (isImgUrl) {
        return (
          <div className="chatbot-avatar chatbot-avatar-has-img">
            <img src={av} alt={title || "Avatar"} className="chatbot-avatar-img" />
          </div>
        );
      }
      return <div className="chatbot-avatar">{av}</div>;
    }
    return <div className="chatbot-avatar">{av}</div>;
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && !inline && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Open ${title}`}
          className={`chatbot-trigger-btn ${isLeft ? "left" : ""} ${themeClass}`}
          title={`Chat with ${title}`}
        >
          <span className="chatbot-status-pulse" aria-hidden="true" />
          {renderTriggerContent()}
        </button>
      )}

      {/* Chat Window */}
      {(isOpen || inline) && (
        <div
          className={`chatbot-window ${isLeft ? "left" : ""} ${themeClass} ${inline ? "chatbot-inline" : ""}`}
          role={inline ? "region" : "dialog"}
          aria-modal={inline ? undefined : true}
          aria-label={title}
        >
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              {renderAvatarContent()}
              <div className="chatbot-header-text">
                <h2 className="chatbot-title">
                  {title}
                  <span
                    className="chatbot-online-indicator"
                    title="Online"
                    aria-hidden="true"
                  />
                </h2>
                <p className="chatbot-subtitle">{subtitle}</p>
              </div>
            </div>
            {!inline && (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI assistant"
                className="chatbot-close-btn"
                title="Close"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {/* Messages Feed */}
          <div className="chatbot-messages" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-msg-row ${message.role}`}
              >
                <div className="chatbot-msg-bubble">
                  {formatMessageContent(message.text)}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="chatbot-msg-row assistant">
                <div className="chatbot-typing" aria-label="Assistant is typing">
                  <span className="chatbot-dot" />
                  <span className="chatbot-dot" />
                  <span className="chatbot-dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          {messages.length <= 2 && !isLoading && suggestions.length > 0 && (
            <div className="chatbot-suggestions">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="chatbot-chip"
                  onClick={() => handleSend(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input Area */}
          <div className="chatbot-input-container">
            <div className="chatbot-input-box">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  isLoading ? "Thinking..." : placeholder || "Ask anything..."
                }
                disabled={isLoading}
                className="chatbot-input"
                aria-label="Message input"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="chatbot-send-btn"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>

            {/* Branding Footer */}
            {showBranding && (
              <div className="chatbot-footer-branding">
                <a
                  href="https://luckya.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chatbot-branding-link"
                >
                  <span>{brandingText}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBotUI;
