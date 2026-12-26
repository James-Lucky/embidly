import CopyButton from "./CopyButton";

export default function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="code-panel">
      <div className="code-header">
        <span>{title}</span>
        <CopyButton text={code} key={code} />
      </div>
      <pre tabIndex={0} aria-label={title}><code>{code}</code></pre>
    </div>
  );
}
