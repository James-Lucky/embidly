import { track } from "../../siteAnalytics";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icons";

export default function CopyButton({ text, command = false }: { text: string; command?: boolean }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let success: boolean;
    try {
      await navigator.clipboard.writeText(text);
      success = true;
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.readOnly = true;
      field.style.cssText = "position:fixed;top:0;opacity:0";
      const previous = document.activeElement;
      document.body.append(field);
      try {
        field.select();
        success = document.execCommand("copy");
      } catch {
        success = false;
      } finally {
        field.remove();
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      }
    }
    if (success) track(command ? "install" : "code");
    setStatus(success ? "Copied" : "Copy failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2000);
  }

  return (
    <button type="button" onClick={copy} className={command ? "install" : "copy"}
      aria-label={command ? `Copy ${text}` : "Copy code"}>
      {command && <Icon name="terminal" size={19} />}
      {command ? <code>{text}</code> : <span>{status || "Copy"}</span>}
      <Icon name={status === "Copied" ? "check" : "copy"} size={command ? 18 : 16} />
      <span className={command ? "copy-status" : "sr-only"} role="status">{status}</span>
    </button>
  );
}
