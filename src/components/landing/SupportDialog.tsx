import { useRef, type FormEvent } from "react";
import Icon from "./Icons";
import { GITHUB_ISSUES_URL } from "./landingData";

export default function SupportDialog() {
  const dialog = useRef<HTMLDialogElement>(null);

  function prepareIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const params = new URLSearchParams({
      title: `[${data.get("topic")}] ${String(data.get("subject")).trim()}`,
      body: String(data.get("message")).trim(),
    });
    // Keep the encoded draft short enough to open as a URL.
    const url = `${GITHUB_ISSUES_URL}/new?${params}`;
    const message = form.elements.namedItem("message") as HTMLTextAreaElement;
    if (!message.value.trim() || url.length > 7900) {
      message.setCustomValidity(!message.value.trim()
        ? "Please describe the issue."
        : "Please shorten the message. You can add more details on GitHub.");
      message.reportValidity();
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <button type="button" className="support-button" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>Support</button>
      <dialog className="support-dialog" ref={dialog} aria-labelledby="support-heading"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button type="button" className="icon-button close-dialog" aria-label="Close support"
            onClick={() => dialog.current?.close()}><Icon name="close" /></button>
          <h2 id="support-heading" className="section-title">Get support</h2>
          <p>Review your draft on GitHub before posting it.</p>
          <form onSubmit={prepareIssue}>
            <label>Topic
              <select name="topic">
                <option>Setup</option><option>Customization</option>
                <option>API connection</option><option>Bug report</option><option>Other</option>
              </select>
            </label>
            <label>Subject
              <input name="subject" placeholder="What do you need help with?" required pattern=".*\S.*" maxLength={100} />
            </label>
            <label>Details
              <textarea name="message" rows={4} required maxLength={1400}
                placeholder="Which framework are you using? What happened?"
                aria-describedby="support-note" onInput={(e) => e.currentTarget.setCustomValidity("")} />
            </label>
            <p id="support-note">GitHub issues are public. Leave out API keys, personal information and private URLs.</p>
            <button type="submit" className="solid-button">Review on GitHub <Icon name="external" size={16} /></button>
          </form>
        </div>
      </dialog>
    </>
  );
}
