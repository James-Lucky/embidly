import React from "react";

export interface Message {
  id: number | string;
  role: "user" | "assistant" | "system";
  text: string;
}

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
  logo?: string;
  avatar?: React.ReactNode | string;
  triggerIcon?: React.ReactNode | string;
  placeholder?: string;
  showBranding?: boolean;
  brandingText?: string;
}

export declare const ChatBot: React.FC<ChatBotProps>;
export declare const ChatBotUI: React.FC<ChatBotUIProps>;
export declare const flotchatContext: string;
export declare const defaultFlotchatContext: string;
export default ChatBot;
