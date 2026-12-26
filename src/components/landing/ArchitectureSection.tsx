import Icon from "./Icons";
import FlotMark from "../chatbot/FlotMark";

const features = [
  {
    id: "chat", title: "Drop-in widget",
    description: "Set your logo, greeting and theme in a single React component.",
  },
  {
    id: "routing", title: "Proxy & streams",
    description: "Route messages through your server and reply with JSON or a live stream.",
  },
  {
    id: "models", title: "AI providers",
    description: "Connect OpenAI, Gemini or Mistral, or use your own model.",
  },
] as const;

export default function ArchitectureSection() {
  return (
    <div id="how-it-works">
      <div className="sky" aria-hidden="true">
        <div className="clouds" />
        <div className="stars"><i /><i /><i /><i /><i /><i /></div>
      </div>
      <div className="showcase" id="diagram">
        <div className="pipeline" role="img"
          aria-label="A visitor sends a message through Flot Chat to your server at POST /api/chat.">
          <div className="node">
            <span><Icon name="visitor" size={30} /></span>
            Visitor
          </div>
          <div className="wire" />
          <div className="node flot-node">
            <span><FlotMark /></span>
            Flot Chat
          </div>
          <div className="wire" />
          <div className="node">
            <span><Icon name="server" size={30} /></span>
            Your server
          </div>
        </div>
      </div>
      <div className="feature-cards shell">
        {features.map(({ id, title, description }) => (
          <article key={id}>
            <h2><Icon name={id} size={22} />{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
